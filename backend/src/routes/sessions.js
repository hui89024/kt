import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, permissionMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 创建点名场次 - 需要 attendance 权限
router.post('/', authMiddleware, permissionMiddleware('attendance'), async (req, res) => {
  try {
    const { class_id, title = '', date, location, subject, course_time, teacher_name } = req.body
    
    if (!class_id) {
      return res.status(400).json({ error: '请选择班级' })
    }

    // 获取学生总数
    const [students] = await pool.query('SELECT COUNT(*) as count FROM students WHERE class_id = ?', [class_id])

    const [result] = await pool.query(
      `INSERT INTO attendance_sessions (class_id, teacher_id, mode, title, date, total_count, location, subject, course_time, teacher_name) 
       VALUES (?, ?, 'grid', ?, ?, ?, ?, ?, ?, ?)`,
      [class_id, req.teacherId, title, date || new Date().toISOString().split('T')[0], students[0].count, 
       location || '', subject || '', course_time || '', teacher_name || '']
    )

    const [session] = await pool.query('SELECT * FROM attendance_sessions WHERE id = ?', [result.insertId])
    res.json(session[0])
  } catch (error) {
    console.error('创建场次错误:', error)
    res.status(500).json({ error: '创建场次失败' })
  }
})

// 获取历史记录列表 - 需要 viewData 权限
router.get('/', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const { class_id } = req.query
    
    let sql = `
      SELECT s.*, c.name as class_name, t.name as recorder_name
      FROM attendance_sessions s 
      LEFT JOIN classes c ON s.class_id = c.id 
      LEFT JOIN teachers t ON s.teacher_id = t.id
    `
    const params = []
    
    if (class_id) {
      sql += ' WHERE s.class_id = ?'
      params.push(class_id)
    }
    
    sql += ' ORDER BY s.created_at DESC'

    const [sessions] = await pool.query(sql, params)
    res.json(sessions)
  } catch (error) {
    console.error('获取历史记录错误:', error)
    res.status(500).json({ error: '获取历史记录失败' })
  }
})

// 获取场次详情 - 需要 viewData 权限
router.get('/:id', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const [sessions] = await pool.query(`
      SELECT s.*, c.name as class_name, t.name as recorder_name
      FROM attendance_sessions s 
      LEFT JOIN classes c ON s.class_id = c.id 
      LEFT JOIN teachers t ON s.teacher_id = t.id
      WHERE s.id = ?
    `, [req.params.id])

    if (sessions.length === 0) {
      return res.status(404).json({ error: '场次不存在' })
    }

    res.json(sessions[0])
  } catch (error) {
    console.error('获取场次详情错误:', error)
    res.status(500).json({ error: '获取场次详情失败' })
  }
})

// 更新场次
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, title, location, subject, course_time, teacher_name } = req.body
    
    const [existing] = await pool.query('SELECT * FROM attendance_sessions WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return res.status(404).json({ error: '场次不存在' })
    }

    // 如果是结束场次，更新实到人数
    if (status === 'finished') {
      const [counts] = await pool.query(
        'SELECT COUNT(*) as count FROM attendance_records WHERE session_id = ? AND status = ?',
        [req.params.id, 'present']
      )
      await pool.query(
        'UPDATE attendance_sessions SET status = ?, present_count = ? WHERE id = ?',
        [status, counts[0].count, req.params.id]
      )
    } else {
      // 更新课表信息
      const updates = []
      const params = []
      if (title !== undefined) { updates.push('title = ?'); params.push(title) }
      if (location !== undefined) { updates.push('location = ?'); params.push(location) }
      if (subject !== undefined) { updates.push('subject = ?'); params.push(subject) }
      if (course_time !== undefined) { updates.push('course_time = ?'); params.push(course_time) }
      if (teacher_name !== undefined) { updates.push('teacher_name = ?'); params.push(teacher_name) }
      if (updates.length > 0) {
        params.push(req.params.id)
        await pool.query(`UPDATE attendance_sessions SET ${updates.join(', ')} WHERE id = ?`, params)
      }
    }

    const [updated] = await pool.query('SELECT * FROM attendance_sessions WHERE id = ?', [req.params.id])
    res.json(updated[0])
  } catch (error) {
    console.error('更新场次错误:', error)
    res.status(500).json({ error: '更新场次失败' })
  }
})

// 删除场次
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM attendance_sessions WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return res.status(404).json({ error: '场次不存在' })
    }

    await pool.query('DELETE FROM attendance_sessions WHERE id = ?', [req.params.id])
    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除场次错误:', error)
    res.status(500).json({ error: '删除场次失败' })
  }
})

// 提交出勤记录 - 需要 attendance 权限
router.post('/:id/records', authMiddleware, permissionMiddleware('attendance'), async (req, res) => {
  try {
    const { records } = req.body
    
    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ error: '请提供出勤记录' })
    }

    // 使用 REPLACE INTO 实现 upsert
    for (const record of records) {
      await pool.query(
        'INSERT INTO attendance_records (session_id, student_id, status, note) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE status = ?, note = ?',
        [req.params.id, record.student_id, record.status, record.note || '', record.status, record.note || '']
      )
    }

    // 更新实到人数
    const [counts] = await pool.query(
      'SELECT COUNT(*) as count FROM attendance_records WHERE session_id = ? AND status = ?',
      [req.params.id, 'present']
    )
    await pool.query('UPDATE attendance_sessions SET present_count = ? WHERE id = ?', [counts[0].count, req.params.id])

    // 返回所有记录
    const [allRecords] = await pool.query(`
      SELECT r.*, s.name as student_name, s.student_no 
      FROM attendance_records r 
      LEFT JOIN students s ON r.student_id = s.id 
      WHERE r.session_id = ?
    `, [req.params.id])

    res.json(allRecords)
  } catch (error) {
    console.error('提交记录错误:', error)
    res.status(500).json({ error: '提交记录失败' })
  }
})

// 获取场次出勤明细 - 需要 viewData 权限
router.get('/:id/records', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const [records] = await pool.query(`
      SELECT r.*, s.name as student_name, s.student_no 
      FROM attendance_records r 
      LEFT JOIN students s ON r.student_id = s.id 
      WHERE r.session_id = ?
    `, [req.params.id])

    res.json(records)
  } catch (error) {
    console.error('获取出勤明细错误:', error)
    res.status(500).json({ error: '获取出勤明细失败' })
  }
})

// 更新单条记录
router.put('/records/:id', authMiddleware, async (req, res) => {
  try {
    const { status, note } = req.body
    
    await pool.query('UPDATE attendance_records SET status = ?, note = ? WHERE id = ?', [status, note || '', req.params.id])

    const [record] = await pool.query(`
      SELECT r.*, s.name as student_name, s.student_no 
      FROM attendance_records r 
      LEFT JOIN students s ON r.student_id = s.id 
      WHERE r.id = ?
    `, [req.params.id])

    res.json(record[0])
  } catch (error) {
    console.error('更新记录错误:', error)
    res.status(500).json({ error: '更新记录失败' })
  }
})

export default router
