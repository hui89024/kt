import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 默认节次模板（标准课表）
const DEFAULT_SLOTS = [
  { name: '1(第1~2节)', sort_order: 1, start_time: '08:30', end_time: '09:50' },
  { name: '2(第3~4节)', sort_order: 2, start_time: '10:10', end_time: '11:30' },
  { name: '3(第5节)', sort_order: 3, start_time: '11:40', end_time: '12:20' },
  { name: '4(第6节)', sort_order: 4, start_time: '12:20', end_time: '13:00' },
  { name: '5(第7~8节)', sort_order: 5, start_time: '14:20', end_time: '15:40' },
  { name: '6(第9~10节)', sort_order: 6, start_time: '16:00', end_time: '17:20' },
  { name: '7(第11~12节)', sort_order: 7, start_time: '17:30', end_time: '18:50' },
  { name: '8(第13~14节)', sort_order: 8, start_time: '19:00', end_time: '20:20' },
  { name: '9(第15~16节)', sort_order: 9, start_time: '20:40', end_time: '22:00' }
]

// 获取某班级的节次配置
router.get('/class/:classId', authMiddleware, async (req, res) => {
  try {
    const { classId } = req.params
    let [rows] = await pool.query(
      'SELECT * FROM time_slots WHERE class_id = ? ORDER BY sort_order, start_time',
      [classId]
    )

    // 如果该班级还没有节次配置，自动初始化默认8节
    if (rows.length === 0) {
      for (const slot of DEFAULT_SLOTS) {
        await pool.query(
          'INSERT INTO time_slots (class_id, name, sort_order, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
          [classId, slot.name, slot.sort_order, slot.start_time, slot.end_time]
        )
      }
      ;[rows] = await pool.query(
        'SELECT * FROM time_slots WHERE class_id = ? ORDER BY sort_order, start_time',
        [classId]
      )
    }

    res.json(rows)
  } catch (error) {
    console.error('获取节次配置错误:', error)
    res.status(500).json({ error: '获取节次配置失败' })
  }
})

// ============ 以下需要管理员权限 ============

// 添加节次
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { class_id, name, sort_order, start_time, end_time } = req.body
    if (!class_id || !name || !start_time || !end_time) {
      return res.status(400).json({ error: '班级、名称、开始时间、结束时间为必填' })
    }

    const [result] = await pool.query(
      'INSERT INTO time_slots (class_id, name, sort_order, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
      [class_id, name, sort_order || 0, start_time, end_time]
    )
    const [row] = await pool.query('SELECT * FROM time_slots WHERE id = ?', [result.insertId])
    res.json(row[0])
  } catch (error) {
    console.error('添加节次错误:', error)
    res.status(500).json({ error: '添加节次失败' })
  }
})

// 更新节次
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, sort_order, start_time, end_time } = req.body
    await pool.query(
      'UPDATE time_slots SET name=?, sort_order=?, start_time=?, end_time=? WHERE id=?',
      [name, sort_order || 0, start_time, end_time, req.params.id]
    )
    const [row] = await pool.query('SELECT * FROM time_slots WHERE id = ?', [req.params.id])
    res.json(row[0])
  } catch (error) {
    console.error('更新节次错误:', error)
    res.status(500).json({ error: '更新节次失败' })
  }
})

// 删除节次
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM time_slots WHERE id = ?', [req.params.id])
    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除节次错误:', error)
    res.status(500).json({ error: '删除节次失败' })
  }
})

// 批量设置节次（先清空再写入）
router.post('/batch', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { class_id, items } = req.body
    if (!class_id || !Array.isArray(items)) {
      return res.status(400).json({ error: '请提供班级ID和节次数据' })
    }

    // 先清空该班级的旧节次
    await pool.query('DELETE FROM time_slots WHERE class_id = ?', [class_id])

    // 批量插入新节次
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      await pool.query(
        'INSERT INTO time_slots (class_id, name, sort_order, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
        [class_id, item.name, i + 1, item.start_time, item.end_time]
      )
    }

    const [rows] = await pool.query(
      'SELECT * FROM time_slots WHERE class_id = ? ORDER BY sort_order',
      [class_id]
    )
    res.json(rows)
  } catch (error) {
    console.error('批量设置节次错误:', error)
    res.status(500).json({ error: '批量设置节次失败' })
  }
})

export default router
