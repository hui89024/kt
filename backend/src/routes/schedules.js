import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 获取某班级的课表
router.get('/class/:classId', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM schedules WHERE class_id = ? ORDER BY day_of_week, start_time',
      [req.params.classId]
    )
    res.json(rows)
  } catch (error) {
    console.error('获取课表错误:', error)
    res.status(500).json({ error: '获取课表失败' })
  }
})

// 根据当前时间自动匹配课表
router.get('/match', authMiddleware, async (req, res) => {
  try {
    const { class_id } = req.query
    if (!class_id) return res.status(400).json({ error: '缺少class_id' })

    // 计算今天是周几（1=周一 7=周日）
    const now = new Date()
    const dayOfWeek = ((now.getDay() + 6) % 7) + 1
    const currentTime = now.toTimeString().slice(0, 8)

    // 查找匹配的课程：当天 + 当前时间在 start_time~end_time 之间
    const [rows] = await pool.query(
      `SELECT * FROM schedules 
       WHERE class_id = ? AND day_of_week = ? 
         AND start_time <= ? AND end_time >= ?
       ORDER BY start_time LIMIT 1`,
      [class_id, dayOfWeek, currentTime, currentTime]
    )

    if (rows.length > 0) {
      const schedule = rows[0]
      const month = now.getMonth() + 1
      const day = now.getDate()
      res.json({
        found: true,
        course_time: `${month}月${day}日（${schedule.time_slot}）`,
        location: schedule.location || '',
        subject: schedule.course_name || '',
        teacher_name: schedule.teacher_name || '',
        schedule_id: schedule.id
      })
    } else {
      res.json({ found: false })
    }
  } catch (error) {
    console.error('匹配课表错误:', error)
    res.status(500).json({ error: '匹配课表失败' })
  }
})

// ============ 以下需要管理员权限 ============

// 添加课表项
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { class_id, day_of_week, time_slot, course_name, location, teacher_name, start_time, end_time } = req.body
    if (!class_id || !day_of_week || !time_slot || !course_name) {
      return res.status(400).json({ error: '班级、星期、节次、课程名称为必填项' })
    }

    const [result] = await pool.query(
      `INSERT INTO schedules (class_id, day_of_week, time_slot, course_name, location, teacher_name, start_time, end_time) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [class_id, day_of_week, time_slot, course_name, location || '', teacher_name || '', start_time, end_time]
    )

    const [row] = await pool.query('SELECT * FROM schedules WHERE id = ?', [result.insertId])
    res.json(row[0])
  } catch (error) {
    console.error('添加课表错误:', error)
    res.status(500).json({ error: '添加课表失败' })
  }
})

// 更新课表项
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { day_of_week, time_slot, course_name, location, teacher_name, start_time, end_time } = req.body
    await pool.query(
      `UPDATE schedules SET day_of_week=?, time_slot=?, course_name=?, location=?, teacher_name=?, start_time=?, end_time=? WHERE id=?`,
      [day_of_week, time_slot, course_name, location || '', teacher_name || '', start_time, end_time, req.params.id]
    )
    const [row] = await pool.query('SELECT * FROM schedules WHERE id = ?', [req.params.id])
    res.json(row[0])
  } catch (error) {
    console.error('更新课表错误:', error)
    res.status(500).json({ error: '更新课表失败' })
  }
})

// 删除课表项
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM schedules WHERE id = ?', [req.params.id])
    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除课表错误:', error)
    res.status(500).json({ error: '删除课表失败' })
  }
})

// 批量导入课表
router.post('/batch', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { class_id, items } = req.body
    if (!class_id || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: '请提供班级ID和课表数据' })
    }

    for (const item of items) {
      await pool.query(
        `INSERT INTO schedules (class_id, day_of_week, time_slot, course_name, location, teacher_name, start_time, end_time) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [class_id, item.day_of_week, item.time_slot, item.course_name, item.location || '', item.teacher_name || '', item.start_time, item.end_time]
      )
    }

    res.json({ message: `成功导入 ${items.length} 条课表` })
  } catch (error) {
    console.error('批量导入课表错误:', error)
    res.status(500).json({ error: '批量导入课表失败' })
  }
})

export default router
