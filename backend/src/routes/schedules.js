import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'

// 将旧格式 time_slot 转换为简洁格式，如 '1(第1~2节)' → '1-2节', '3(第5节)' → '5节'
function formatTimeSlot(slot) {
  if (!slot) return slot
  return slot.replace(/\d+\(第(\d+)(?:~(\d+))?节\)/g, (_, start, end) => {
    return end ? `${start}-${end}节` : `${start}节`
  })
}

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

// 根据当前时间模糊匹配课表（优先当前→下一节→最近结束，附带当天所有课程）
router.get('/match', authMiddleware, async (req, res) => {
  try {
    const { class_id } = req.query
    if (!class_id) return res.status(400).json({ error: '缺少class_id' })

    const now = new Date()
    const dayOfWeek = ((now.getDay() + 6) % 7) + 1 // 1=周一 7=周日
    const currentTime = now.toTimeString().slice(0, 8) // HH:MM:SS
    const month = now.getMonth() + 1
    const day = now.getDate()

    // 查询当天所有课程
    const [allRows] = await pool.query(
      `SELECT s.*, ts.name AS slot_name FROM schedules s
       LEFT JOIN time_slots ts ON ts.class_id = s.class_id AND ts.start_time = s.start_time AND ts.end_time = s.end_time
       WHERE s.class_id = ? AND s.day_of_week = ?
       ORDER BY s.start_time`,
      [class_id, dayOfWeek]
    )

    // 查询当天课程（无 slot_name 的也返回）
    const todayCourses = allRows.map(r => ({
      id: r.id,
      time_slot: r.time_slot,
      slot_name: r.slot_name || r.time_slot,
      course_name: r.course_name,
      location: r.location,
      teacher_name: r.teacher_name,
      start_time: r.start_time,
      end_time: r.end_time,
      day_of_week: r.day_of_week,
      course_time: `${month}月${day}日（${formatTimeSlot(r.time_slot)}）`
    }))

    // 匹配逻辑
    let match = null
    let matchType = ''

    // 1. 精确匹配：当前时间在某个课程时间段内
    const current = allRows.find(r => r.start_time <= currentTime && r.end_time >= currentTime)
    if (current) {
      match = current
      matchType = 'current'
    }

    // 2. 模糊匹配：下一个即将开始的课
    if (!match) {
      const upcoming = allRows.find(r => r.start_time > currentTime)
      if (upcoming) {
        match = upcoming
        matchType = 'upcoming'
      }
    }

    // 3. 模糊匹配：最近结束的课
    if (!match) {
      const past = [...allRows].reverse().find(r => r.end_time <= currentTime)
      if (past) {
        match = past
        matchType = 'recent'
      }
    }

    if (match) {
      res.json({
        found: true,
        match_type: matchType, // current=正在上 / upcoming=即将开始 / recent=最近结束
        course_time: `${month}月${day}日（${formatTimeSlot(match.time_slot)}）`,
        location: match.location || '',
        subject: match.course_name || '',
        teacher_name: match.teacher_name || '',
        schedule_id: match.id,
        time_slot: match.time_slot,
        start_time: match.start_time,
        end_time: match.end_time,
        today_courses: todayCourses
      })
    } else {
      res.json({
        found: false,
        today_courses: todayCourses
      })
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

// 清空某班级课表
router.delete('/class/:classId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM schedules WHERE class_id = ?', [req.params.classId])
    res.json({ message: `已清空 ${result.affectedRows} 条课表` })
  } catch (error) {
    console.error('清空课表错误:', error)
    res.status(500).json({ error: '清空课表失败' })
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
