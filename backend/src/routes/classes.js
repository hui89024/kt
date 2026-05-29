import express from 'express'
import pool from '../config/database.js'
import { authMiddleware, adminMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 获取班级列表（含学生人数）- 按用户关联过滤
router.get('/', authMiddleware, async (req, res) => {
  try {
    // admin 看所有班级，非 admin 只看关联的班级
    if (req.userRole === 'admin') {
      const [classes] = await pool.query(`
        SELECT c.*, COUNT(s.id) as student_count 
        FROM classes c 
        LEFT JOIN students s ON c.id = s.class_id 
        GROUP BY c.id 
        ORDER BY c.created_at DESC
      `)
      return res.json(classes)
    }

    // 非管理员：只返回关联的班级
    const [classes] = await pool.query(`
      SELECT c.*, COUNT(s.id) as student_count 
      FROM classes c 
      INNER JOIN teacher_classes tc ON c.id = tc.class_id AND tc.teacher_id = ?
      LEFT JOIN students s ON c.id = s.class_id 
      GROUP BY c.id 
      ORDER BY c.created_at DESC
    `, [req.teacherId])

    res.json(classes)
  } catch (error) {
    console.error('获取班级列表错误:', error)
    res.status(500).json({ error: '获取班级列表失败' })
  }
})

// 获取班级详情 - 所有用户可见
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [classes] = await pool.query(`
      SELECT c.*, COUNT(s.id) as student_count 
      FROM classes c 
      LEFT JOIN students s ON c.id = s.class_id 
      WHERE c.id = ?
      GROUP BY c.id
    `, [req.params.id])

    if (classes.length === 0) {
      return res.status(404).json({ error: '班级不存在' })
    }

    res.json(classes[0])
  } catch (error) {
    console.error('获取班级详情错误:', error)
    res.status(500).json({ error: '获取班级详情失败' })
  }
})

// 创建班级 - 仅管理员
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description = '' } = req.body
    
    if (!name) {
      return res.status(400).json({ error: '班级名称不能为空' })
    }

    const [result] = await pool.query(
      'INSERT INTO classes (teacher_id, name, description) VALUES (?, ?, ?)',
      [req.teacherId, name, description]
    )

    const [newClass] = await pool.query('SELECT * FROM classes WHERE id = ?', [result.insertId])
    res.json(newClass[0])
  } catch (error) {
    console.error('创建班级错误:', error)
    res.status(500).json({ error: '创建班级失败' })
  }
})

// 更新班级 - 仅管理员
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description } = req.body
    
    const [classes] = await pool.query('SELECT * FROM classes WHERE id = ?', [req.params.id])
    if (classes.length === 0) {
      return res.status(404).json({ error: '班级不存在' })
    }

    await pool.query('UPDATE classes SET name = ?, description = ? WHERE id = ?', [name, description, req.params.id])

    const [updated] = await pool.query('SELECT * FROM classes WHERE id = ?', [req.params.id])
    res.json(updated[0])
  } catch (error) {
    console.error('更新班级错误:', error)
    res.status(500).json({ error: '更新班级失败' })
  }
})

// 删除班级 - 仅管理员
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [classes] = await pool.query('SELECT * FROM classes WHERE id = ?', [req.params.id])
    if (classes.length === 0) {
      return res.status(404).json({ error: '班级不存在' })
    }

    await pool.query('DELETE FROM classes WHERE id = ?', [req.params.id])
    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除班级错误:', error)
    res.status(500).json({ error: '删除班级失败' })
  }
})

// 获取班级学生列表 - 所有用户可见
router.get('/:id/students', authMiddleware, async (req, res) => {
  try {
    const [students] = await pool.query(
      'SELECT * FROM students WHERE class_id = ? ORDER BY sort_order, id',
      [req.params.id]
    )
    res.json(students)
  } catch (error) {
    console.error('获取学生列表错误:', error)
    res.status(500).json({ error: '获取学生列表失败' })
  }
})

// 添加学生 - 仅管理员
router.post('/:id/students', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, student_no = '' } = req.body
    
    if (!name) {
      return res.status(400).json({ error: '学生姓名不能为空' })
    }

    // 获取当前最大排序
    const [maxOrder] = await pool.query('SELECT MAX(sort_order) as max FROM students WHERE class_id = ?', [req.params.id])
    const sortOrder = (maxOrder[0].max || 0) + 1

    const [result] = await pool.query(
      'INSERT INTO students (class_id, name, student_no, sort_order) VALUES (?, ?, ?, ?)',
      [req.params.id, name, student_no, sortOrder]
    )

    const [newStudent] = await pool.query('SELECT * FROM students WHERE id = ?', [result.insertId])
    res.json(newStudent[0])
  } catch (error) {
    console.error('添加学生错误:', error)
    res.status(500).json({ error: '添加学生失败' })
  }
})

// 更新学生 - 仅管理员
router.put('/:id/students/:studentId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, student_no } = req.body
    
    const [students] = await pool.query('SELECT * FROM students WHERE id = ? AND class_id = ?', [req.params.studentId, req.params.id])
    if (students.length === 0) {
      return res.status(404).json({ error: '学生不存在' })
    }

    await pool.query('UPDATE students SET name = ?, student_no = ? WHERE id = ?', [name, student_no, req.params.studentId])

    const [updated] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.studentId])
    res.json(updated[0])
  } catch (error) {
    console.error('更新学生错误:', error)
    res.status(500).json({ error: '更新学生失败' })
  }
})

// 删除学生 - 仅管理员
router.delete('/:id/students/:studentId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [students] = await pool.query('SELECT * FROM students WHERE id = ? AND class_id = ?', [req.params.studentId, req.params.id])
    if (students.length === 0) {
      return res.status(404).json({ error: '学生不存在' })
    }

    await pool.query('DELETE FROM students WHERE id = ?', [req.params.studentId])
    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除学生错误:', error)
    res.status(500).json({ error: '删除学生失败' })
  }
})

// 批量导入学生 - 仅管理员
router.post('/:id/students/batch', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { names } = req.body
    
    if (!names || !Array.isArray(names) || names.length === 0) {
      return res.status(400).json({ error: '请提供学生姓名列表' })
    }

    // 获取当前最大排序
    const [maxOrder] = await pool.query('SELECT MAX(sort_order) as max FROM students WHERE class_id = ?', [req.params.id])
    let sortOrder = (maxOrder[0].max || 0) + 1

    // 批量插入
    const values = names.map(name => [req.params.id, name, '', sortOrder++])
    await pool.query(
      'INSERT INTO students (class_id, name, student_no, sort_order) VALUES ?',
      [values]
    )

    // 返回插入的学生
    const [students] = await pool.query(
      'SELECT * FROM students WHERE class_id = ? ORDER BY sort_order',
      [req.params.id]
    )

    res.json(students.slice(-names.length))
  } catch (error) {
    console.error('批量导入学生错误:', error)
    res.status(500).json({ error: '批量导入失败' })
  }
})

// 更新学生排序 - 仅管理员
router.put('/:id/students/sort', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { studentIds } = req.body
    
    for (let i = 0; i < studentIds.length; i++) {
      await pool.query('UPDATE students SET sort_order = ? WHERE id = ? AND class_id = ?', [i, studentIds[i], req.params.id])
    }

    res.json({ message: '排序更新成功' })
  } catch (error) {
    console.error('更新排序错误:', error)
    res.status(500).json({ error: '更新排序失败' })
  }
})

export default router
