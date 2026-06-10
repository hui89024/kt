import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, permissionMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 获取某班级今天的收手机值班信息（自动初始化）
router.get('/class/:classId', authMiddleware, permissionMiddleware('phoneDuty'), async (req, res) => {
  try {
    const { classId } = req.params
    const today = new Date().toISOString().slice(0, 10)

    let [duties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       WHERE pd.class_id = ? AND pd.duty_date = ?
       ORDER BY pd.queue_order`,
      [classId, today]
    )

    // 如果今天还没有值班记录，自动初始化（接续昨天轮转）
    if (duties.length === 0) {
      const [students] = await pool.query(
        'SELECT * FROM students WHERE class_id = ? ORDER BY sort_order, id',
        [classId]
      )

      if (students.length > 0) {
        // 获取上一天最后值班的学生ID，接续轮转
        const [lastDuty] = await pool.query(
          `SELECT student_id FROM phone_duty 
           WHERE class_id = ? AND status IN ('completed','current')
           ORDER BY duty_date DESC, queue_order DESC LIMIT 1`,
          [classId]
        )
        let startOffset = 0
        if (lastDuty.length > 0) {
          const lastIdx = students.findIndex(s => s.id === lastDuty[0].student_id)
          startOffset = (lastIdx + 1) % students.length
        }

        const values = []
        for (let i = 0; i < students.length; i++) {
          const studentIdx = (startOffset + i) % students.length
          const status = i === 0 ? 'current' : 'pending'
          values.push([classId, students[studentIdx].id, status, i, today, i === 0 ? new Date() : null])
        }

        await pool.query(
          'INSERT INTO phone_duty (class_id, student_id, status, queue_order, duty_date, started_at) VALUES ?',
          [values]
        )

        ;[duties] = await pool.query(
          `SELECT pd.*, s.name as student_name, s.student_no
           FROM phone_duty pd
           JOIN students s ON pd.student_id = s.id
           WHERE pd.class_id = ? AND pd.duty_date = ?
           ORDER BY pd.queue_order`,
          [classId, today]
        )
      }
    }

    const currentDuty = duties.find(d => d.status === 'current') || null
    res.json({ duties, currentDuty, today })
  } catch (error) {
    console.error('获取收手机值班错误:', error)
    res.status(500).json({ error: '获取收手机值班失败' })
  }
})

// 初始化某班级今天的收手机值班名单
router.post('/class/:classId/init', authMiddleware, permissionMiddleware('phoneDuty'), async (req, res) => {
  try {
    const { classId } = req.params
    const today = new Date().toISOString().slice(0, 10)

    // 检查今天是否已初始化
    const [existing] = await pool.query(
      'SELECT id FROM phone_duty WHERE class_id = ? AND duty_date = ?',
      [classId, today]
    )
    if (existing.length > 0) {
      const [duties] = await pool.query(
        `SELECT pd.*, s.name as student_name, s.student_no
         FROM phone_duty pd
         JOIN students s ON pd.student_id = s.id
         WHERE pd.class_id = ? AND pd.duty_date = ?
         ORDER BY pd.queue_order`,
        [classId, today]
      )
      const currentDuty = duties.find(d => d.status === 'current') || null
      return res.json({ duties, currentDuty, today })
    }

    // 获取班级学生列表
    const [students] = await pool.query(
      'SELECT * FROM students WHERE class_id = ? ORDER BY sort_order, id',
      [classId]
    )

    if (students.length === 0) {
      return res.status(400).json({ error: '班级中没有学生' })
    }

    // 获取上一天最后值班的学生ID，接续轮转
    const [lastDuty] = await pool.query(
      `SELECT student_id FROM phone_duty 
       WHERE class_id = ? AND status IN ('completed','current')
       ORDER BY duty_date DESC, queue_order DESC LIMIT 1`,
      [classId]
    )
    let startOffset = 0
    if (lastDuty.length > 0) {
      const lastIdx = students.findIndex(s => s.id === lastDuty[0].student_id)
      startOffset = (lastIdx + 1) % students.length
    }

    // 生成值班队列（接续昨日轮转）
    const values = []
    for (let i = 0; i < students.length; i++) {
      const studentIdx = (startOffset + i) % students.length
      const status = i === 0 ? 'current' : 'pending'
      values.push([classId, students[studentIdx].id, status, i, today, i === 0 ? new Date() : null])
    }

    await pool.query(
      'INSERT INTO phone_duty (class_id, student_id, status, queue_order, duty_date, started_at) VALUES ?',
      [values]
    )

    const [duties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       WHERE pd.class_id = ? AND pd.duty_date = ?
       ORDER BY pd.queue_order`,
      [classId, today]
    )
    const currentDuty = duties.find(d => d.status === 'current') || null

    res.json({ duties, currentDuty, today })
  } catch (error) {
    console.error('初始化收手机值班错误:', error)
    res.status(500).json({ error: '初始化收手机值班失败' })
  }
})

// 回退到指定值班人（从该人开始继续轮转）— 必须在 /:dutyId 之前定义，避免路由冲突
router.put('/class/:classId/rollback', authMiddleware, permissionMiddleware('phoneDuty'), async (req, res) => {
  const conn = await pool.getConnection()
  try {
    const { classId } = req.params
    const { dutyId } = req.body
    const today = new Date().toISOString().slice(0, 10)

    if (!dutyId) {
      conn.release()
      return res.status(400).json({ error: '请指定要回退到的值班人' })
    }

    await conn.beginTransaction()

    // 查找目标值班记录
    const [targetDuties] = await conn.query(
      'SELECT * FROM phone_duty WHERE id = ? AND class_id = ? AND duty_date = ?',
      [dutyId, classId, today]
    )
    if (targetDuties.length === 0) {
      await conn.rollback()
      conn.release()
      return res.status(404).json({ error: '值班记录不存在' })
    }

    const targetDuty = targetDuties[0]
    const targetOrder = targetDuty.queue_order
    const now = new Date()

    // 1. 将目标之前的所有非 completed 记录设为 completed（不再参与后续轮转，也不会被召回）
    await conn.query(
      `UPDATE phone_duty SET status = 'completed', completed_at = COALESCE(completed_at, ?)
       WHERE class_id = ? AND duty_date = ? AND queue_order < ? AND status != 'completed'`,
      [now, classId, today, targetOrder]
    )

    // 2. 将目标及之后的所有记录重置为 pending，从目标开始往后轮
    await conn.query(
      `UPDATE phone_duty SET status = 'pending', started_at = NULL, completed_at = NULL
       WHERE class_id = ? AND duty_date = ? AND queue_order >= ?`,
      [classId, today, targetOrder]
    )

    // 将目标设为 current
    await conn.query(
      `UPDATE phone_duty SET status = 'current', started_at = ? WHERE id = ?`,
      [now, targetDuty.id]
    )

    await conn.commit()
    conn.release()

    // 返回完整数据
    const [allDuties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       WHERE pd.class_id = ? AND pd.duty_date = ?
       ORDER BY pd.queue_order`,
      [classId, today]
    )
    const currentDuty = allDuties.find(d => d.status === 'current') || null

    res.json({ duties: allDuties, currentDuty })
  } catch (error) {
    await conn.rollback()
    conn.release()
    console.error('回退值班错误:', error)
    res.status(500).json({ error: '回退值班失败' })
  }
})

// 更新值班状态（完成/请假/跳过）— 自动推进到下一个人
router.put('/:dutyId', authMiddleware, permissionMiddleware('phoneDuty'), async (req, res) => {
  const conn = await pool.getConnection()
  try {
    const { dutyId } = req.params
    const { status } = req.body

    if (!['completed', 'leave', 'skipped'].includes(status)) {
      conn.release()
      return res.status(400).json({ error: '无效的状态' })
    }

    await conn.beginTransaction()

    // 获取当前记录
    const [duties] = await conn.query('SELECT * FROM phone_duty WHERE id = ?', [dutyId])
    if (duties.length === 0) {
      await conn.rollback()
      conn.release()
      return res.status(404).json({ error: '值班记录不存在' })
    }

    const duty = duties[0]

    if (duty.status !== 'current') {
      await conn.rollback()
      conn.release()
      return res.status(400).json({ error: '只能操作当前值班的人' })
    }

    const now = new Date()

    // 1. 更新当前人的状态（不动 queue_order，保持原始顺序）
    await conn.query(
      'UPDATE phone_duty SET status = ?, completed_at = ? WHERE id = ?',
      [status, now, dutyId]
    )

    // 2. 确定下一个 current
    let nextCurrent = null

    if (status === 'completed') {
      // 完成：先召回最早被跳过/请假的人（FIFO 按 completed_at）
      const [skippedDuties] = await conn.query(
        `SELECT * FROM phone_duty 
         WHERE class_id = ? AND duty_date = ? AND status IN ('skipped','leave')
         ORDER BY completed_at ASC LIMIT 1`,
        [duty.class_id, duty.duty_date]
      )
      if (skippedDuties.length > 0) {
        nextCurrent = skippedDuties[0]
      }
    }

    // 如果没有需要召回的人，找正常队列的下一个 pending
    if (!nextCurrent) {
      const [nextPending] = await conn.query(
        `SELECT * FROM phone_duty 
         WHERE class_id = ? AND duty_date = ? AND status = 'pending'
         ORDER BY queue_order LIMIT 1`,
        [duty.class_id, duty.duty_date]
      )
      if (nextPending.length > 0) {
        nextCurrent = nextPending[0]
      }
    }

    // 如果还是没有（所有人都处理完了），循环：全部重置为 pending
    if (!nextCurrent) {
      await conn.query(
        `UPDATE phone_duty SET status = 'pending', started_at = NULL, completed_at = NULL
         WHERE class_id = ? AND duty_date = ?`,
        [duty.class_id, duty.duty_date]
      )
      const [resetPending] = await conn.query(
        `SELECT * FROM phone_duty 
         WHERE class_id = ? AND duty_date = ? AND status = 'pending'
         ORDER BY queue_order LIMIT 1`,
        [duty.class_id, duty.duty_date]
      )
      if (resetPending.length > 0) {
        nextCurrent = resetPending[0]
      }
    }

    // 设为 current
    if (nextCurrent) {
      await conn.query(
        'UPDATE phone_duty SET status = ?, started_at = ? WHERE id = ?',
        ['current', now, nextCurrent.id]
      )
    }

    await conn.commit()
    conn.release()

    // 返回完整数据
    const [allDuties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       WHERE pd.class_id = ? AND pd.duty_date = ?
       ORDER BY pd.queue_order`,
      [duty.class_id, duty.duty_date]
    )
    const currentDuty = allDuties.find(d => d.status === 'current') || null

    res.json({ duties: allDuties, currentDuty })
  } catch (error) {
    await conn.rollback()
    conn.release()
    console.error('更新值班状态错误:', error)
    res.status(500).json({ error: '更新值班状态失败' })
  }
})

// 重置某班级今天的收手机值班（回到第一个人）
router.post('/class/:classId/reset', authMiddleware, permissionMiddleware('phoneDuty'), async (req, res) => {
  const conn = await pool.getConnection()
  try {
    const { classId } = req.params
    const today = new Date().toISOString().slice(0, 10)

    await conn.beginTransaction()

    // 删除今天所有记录
    await conn.query(
      'DELETE FROM phone_duty WHERE class_id = ? AND duty_date = ?',
      [classId, today]
    )

    // 获取班级学生列表
    const [students] = await conn.query(
      'SELECT * FROM students WHERE class_id = ? ORDER BY sort_order, id',
      [classId]
    )

    if (students.length === 0) {
      await conn.rollback()
      conn.release()
      return res.status(400).json({ error: '班级中没有学生' })
    }

    // 从第一个人开始重新生成队列
    const values = []
    for (let i = 0; i < students.length; i++) {
      const status = i === 0 ? 'current' : 'pending'
      values.push([classId, students[i].id, status, i, today, i === 0 ? new Date() : null])
    }

    await conn.query(
      'INSERT INTO phone_duty (class_id, student_id, status, queue_order, duty_date, started_at) VALUES ?',
      [values]
    )

    await conn.commit()
    conn.release()

    // 返回完整数据
    const [duties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       WHERE pd.class_id = ? AND pd.duty_date = ?
       ORDER BY pd.queue_order`,
      [classId, today]
    )
    const currentDuty = duties.find(d => d.status === 'current') || null

    res.json({ duties, currentDuty, today })
  } catch (error) {
    await conn.rollback()
    conn.release()
    console.error('重置收手机值班错误:', error)
    res.status(500).json({ error: '重置收手机值班失败' })
  }
})

// 获取某班级的收手机值班历史 - 需要 viewData 权限
router.get('/class/:classId/history', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const { classId } = req.params
    const days = parseInt(req.query.days) || 7

    const [duties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       WHERE pd.class_id = ? AND pd.duty_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY pd.duty_date DESC, pd.queue_order`,
      [classId, days]
    )

    res.json(duties)
  } catch (error) {
    console.error('获取值班历史错误:', error)
    res.status(500).json({ error: '获取值班历史失败' })
  }
})

// 获取所有班级的收手机值班历史 - 需要 viewData 权限
router.get('/history', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30

    const [duties] = await pool.query(
      `SELECT pd.*, s.name as student_name, s.student_no, c.name as class_name
       FROM phone_duty pd
       JOIN students s ON pd.student_id = s.id
       JOIN classes c ON pd.class_id = c.id
       WHERE pd.duty_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY pd.duty_date DESC, pd.class_id, pd.queue_order`,
      [days]
    )

    res.json(duties)
  } catch (error) {
    console.error('获取全部值班历史错误:', error)
    res.status(500).json({ error: '获取值班历史失败' })
  }
})

export default router
