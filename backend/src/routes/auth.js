import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/database.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, password, name, role = 'monitor', customRoleName } = req.body
    
    if (!username || !password || !name) {
      return res.status(400).json({ error: '请填写所有必填字段' })
    }

    // 角色只能是 admin 或 monitor
    const userRole = role === 'admin' ? 'admin' : 'monitor'

    // 检查用户是否存在
    const [existing] = await pool.query('SELECT id FROM teachers WHERE username = ?', [username])
    if (existing.length > 0) {
      return res.status(400).json({ error: '用户名已存在' })
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10)
    
    // 创建用户
    const [result] = await pool.query(
      'INSERT INTO teachers (username, password, name, role, custom_role_name) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, name, userRole, customRoleName || null]
    )

    const token = jwt.sign(
      { userId: result.insertId, teacherId: result.insertId, role: userRole },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    res.json({
      token,
      user: { 
        id: result.insertId, 
        username, 
        name, 
        role: userRole,
        customRoleName: customRoleName || null
      }
    })
  } catch (error) {
    console.error('注册错误:', error)
    res.status(500).json({ error: '注册失败' })
  }
})

// 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ error: '请输入用户名和密码' })
    }

    // 查找用户
    const [users] = await pool.query('SELECT * FROM teachers WHERE username = ?', [username])
    if (users.length === 0) {
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    const user = users[0]

    // 验证密码
    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    // 生成 Token
    const token = jwt.sign(
      { userId: user.id, teacherId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    res.json({
      token,
      user: { 
        id: user.id, 
        username: user.username, 
        name: user.name,
        role: user.role,
        customRoleName: user.custom_role_name
      }
    })
  } catch (error) {
    console.error('登录错误:', error)
    res.status(500).json({ error: '登录失败' })
  }
})

// 获取当前用户
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, name, role, custom_role_name, created_at FROM teachers WHERE id = ?',
      [req.teacherId]
    )
    
    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' })
    }

    const user = users[0]
    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      customRoleName: user.custom_role_name,
      created_at: user.created_at
    })
  } catch (error) {
    console.error('获取用户信息错误:', error)
    res.status(500).json({ error: '获取用户信息失败' })
  }
})

// 更新个人信息
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, customRoleName } = req.body
    
    if (!name) {
      return res.status(400).json({ error: '姓名不能为空' })
    }

    await pool.query(
      'UPDATE teachers SET name = ?, custom_role_name = ? WHERE id = ?',
      [name, customRoleName || null, req.teacherId]
    )

    const [users] = await pool.query(
      'SELECT id, username, name, role, custom_role_name, created_at FROM teachers WHERE id = ?',
      [req.teacherId]
    )

    const user = users[0]
    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      customRoleName: user.custom_role_name,
      created_at: user.created_at
    })
  } catch (error) {
    console.error('更新个人信息错误:', error)
    res.status(500).json({ error: '更新失败' })
  }
})

// 修改密码
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body
    
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: '请填写所有字段' })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: '新密码至少6位' })
    }

    // 验证旧密码
    const [users] = await pool.query('SELECT password FROM teachers WHERE id = ?', [req.teacherId])
    const isValid = await bcrypt.compare(oldPassword, users[0].password)
    
    if (!isValid) {
      return res.status(401).json({ error: '原密码错误' })
    }

    // 更新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    await pool.query('UPDATE teachers SET password = ? WHERE id = ?', [hashedPassword, req.teacherId])

    res.json({ message: '密码修改成功' })
  } catch (error) {
    console.error('修改密码错误:', error)
    res.status(500).json({ error: '修改密码失败' })
  }
})

// ============ 用户管理 API (仅管理员) ============

// 获取所有用户列表
router.get('/users', authMiddleware, async (req, res) => {
  try {
    // 检查是否为管理员
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: '仅管理员可访问' })
    }

    const [users] = await pool.query(
      'SELECT id, username, name, role, custom_role_name, created_at FROM teachers ORDER BY created_at DESC'
    )

    res.json(users.map(u => ({
      id: u.id,
      username: u.username,
      name: u.name,
      role: u.role,
      customRoleName: u.custom_role_name,
      created_at: u.created_at
    })))
  } catch (error) {
    console.error('获取用户列表错误:', error)
    res.status(500).json({ error: '获取用户列表失败' })
  }
})

// 创建用户
router.post('/users', authMiddleware, async (req, res) => {
  try {
    // 检查是否为管理员
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: '仅管理员可访问' })
    }

    const { username, password, name, role = 'monitor', customRoleName } = req.body

    if (!username || !password || !name) {
      return res.status(400).json({ error: '请填写所有必填字段' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: '密码至少6位' })
    }

    // 检查用户名是否已存在
    const [existing] = await pool.query('SELECT id FROM teachers WHERE username = ?', [username])
    if (existing.length > 0) {
      return res.status(400).json({ error: '用户名已存在' })
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10)

    // 创建用户
    const [result] = await pool.query(
      'INSERT INTO teachers (username, password, name, role, custom_role_name) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, name, role, customRoleName || null]
    )

    res.status(201).json({
      id: result.insertId,
      username,
      name,
      role,
      customRoleName: customRoleName || null
    })
  } catch (error) {
    console.error('创建用户错误:', error)
    res.status(500).json({ error: '创建用户失败' })
  }
})

// 更新用户
router.put('/users/:id', authMiddleware, async (req, res) => {
  try {
    // 检查是否为管理员
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: '仅管理员可访问' })
    }

    const { id } = req.params
    const { name, role, customRoleName, password } = req.body

    // 不允许修改自己
    if (parseInt(id) === req.teacherId) {
      return res.status(400).json({ error: '不能修改自己的账号' })
    }

    // 构建更新语句
    let query = 'UPDATE teachers SET name = ?, role = ?, custom_role_name = ?'
    let params = [name, role, customRoleName || null]

    // 如果提供了新密码
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: '密码至少6位' })
      }
      const hashedPassword = await bcrypt.hash(password, 10)
      query += ', password = ?'
      params.push(hashedPassword)
    }

    query += ' WHERE id = ?'
    params.push(id)

    await pool.query(query, params)

    const [users] = await pool.query(
      'SELECT id, username, name, role, custom_role_name, created_at FROM teachers WHERE id = ?',
      [id]
    )

    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' })
    }

    const user = users[0]
    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      customRoleName: user.custom_role_name,
      created_at: user.created_at
    })
  } catch (error) {
    console.error('更新用户错误:', error)
    res.status(500).json({ error: '更新用户失败' })
  }
})

// 删除用户
router.delete('/users/:id', authMiddleware, async (req, res) => {
  try {
    // 检查是否为管理员
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: '仅管理员可访问' })
    }

    const { id } = req.params

    // 不允许删除自己
    if (parseInt(id) === req.teacherId) {
      return res.status(400).json({ error: '不能删除自己的账号' })
    }

    // 检查用户是否存在
    const [users] = await pool.query('SELECT id FROM teachers WHERE id = ?', [id])
    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' })
    }

    // 删除用户
    await pool.query('DELETE FROM teachers WHERE id = ?', [id])

    res.json({ message: '删除成功' })
  } catch (error) {
    console.error('删除用户错误:', error)
    res.status(500).json({ error: '删除用户失败' })
  }
})

export default router
