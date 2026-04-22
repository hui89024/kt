import express from 'express'
import pool from '../config/database.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 更新学生
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, student_no } = req.body
    
    if (!name) {
      return res.status(400).json({ error: '学生姓名不能为空' })
    }

    const [existing] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return res.status(404).json({ error: '学生不存在' })
    }

    await pool.query('UPDATE students SET name = ?, student_no = ? WHERE id = ?', [name, student_no, req.params.id])

    const [updated] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id])
    res.json(updated[0])
  } catch (error) {
    console.error('更新学生错误:', error)
    res.status(500).json({ error: '更新学生失败' })
  }
})

// 删除学生
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return res.status(404).json({ error: '学生不存在' })
    }

    await pool.query('DELETE FROM students WHERE id = ?', [req.params.id])
    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除学生错误:', error)
    res.status(500).json({ error: '删除学生失败' })
  }
})

export default router
