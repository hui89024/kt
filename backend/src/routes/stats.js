import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, permissionMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 班级统计数据 - 需要 viewData 权限
router.get('/class/:id', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) as count FROM students WHERE class_id = ?', [req.params.id])
    
    const stats = await pool.query(`
      SELECT 
        COUNT(DISTINCT ar.session_id) as total_sessions,
        SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) as total_present,
        SUM(CASE WHEN ar.status = 'absent' THEN 1 ELSE 0 END) as total_absent,
        SUM(CASE WHEN ar.status = 'late' THEN 1 ELSE 0 END) as total_late,
        SUM(CASE WHEN ar.status = 'leave' THEN 1 ELSE 0 END) as total_leave
      FROM attendance_records ar
      JOIN attendance_sessions s ON ar.session_id = s.id
      WHERE s.class_id = ?
    `, [req.params.id])

    res.json({
      total_students: total[0][0].count,
      ...stats[0][0]
    })
  } catch (error) {
    console.error('班级统计错误:', error)
    res.status(500).json({ error: '获取统计数据失败' })
  }
})

// 班级出勤率趋势
router.get('/class/:id/trend', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.date,
        s.total_count,
        s.present_count,
        ROUND(s.present_count * 100.0 / s.total_count, 1) as rate
      FROM attendance_sessions s
      WHERE s.class_id = ? AND s.status = 'finished'
      ORDER BY s.date DESC
      LIMIT 30
    `, [req.params.id])

    res.json(rows.reverse())
  } catch (error) {
    console.error('出勤趋势错误:', error)
    res.status(500).json({ error: '获取出勤趋势失败' })
  }
})

// 学生个人出勤统计
router.get('/student/:id', authMiddleware, permissionMiddleware('viewData'), async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN ar.status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN ar.status = 'late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN ar.status = 'leave' THEN 1 ELSE 0 END) as leave
      FROM attendance_records ar
      WHERE ar.student_id = ?
    `, [req.params.id])

    const [student] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id])

    res.json({
      student: student[0],
      ...stats[0][0]
    })
  } catch (error) {
    console.error('学生统计错误:', error)
    res.status(500).json({ error: '获取学生统计失败' })
  }
})

export default router
