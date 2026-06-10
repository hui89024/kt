import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/database.js'
import { authMiddleware } from '../middleware/auth.js'

// 解析 permissions（确保返回对象）
function parsePermissions(permissions) {
  if (!permissions) return null
  if (typeof permissions === 'string') {
    try { return JSON.parse(permissions) } catch { return null }
  }
  return permissions
}

const router = express.Router()

// 注册（已关闭公开注册，仅管理员可在设置页添加用户）
router.post('/register', (req, res) => {
  res.status(403).json({ error: '注册功能已关闭，请联系管理员添加账号' })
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
    const perms = parsePermissions(user.permissions)
    const token = jwt.sign(
      { userId: user.id, teacherId: user.id, role: user.role, permissions: perms },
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
        customRoleName: user.custom_role_name,
        permissions: perms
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
      'SELECT id, username, name, role, custom_role_name, permissions, created_at FROM teachers WHERE id = ?',
      [req.teacherId]
    )
    
    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' })
    }

    const user = users[0]
    const perms = parsePermissions(user.permissions)
    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      customRoleName: user.custom_role_name,
      permissions: perms,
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
      'SELECT id, username, name, role, custom_role_name, permissions, created_at FROM teachers WHERE id = ?',
      [req.teacherId]
    )

    const user = users[0]
    res.json({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      customRoleName: user.custom_role_name,
      permissions: parsePermissions(user.permissions),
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

// 获取所有用户列表（含关联班级）
router.get('/users', authMiddleware, async (req, res) => {
  try {
    // 检查是否为管理员
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: '仅管理员可访问' })
    }

    const [users] = await pool.query(
      'SELECT id, username, name, role, custom_role_name, permissions, created_at FROM teachers ORDER BY created_at DESC'
    )

    // 获取每个用户关联的班级
    const [tcRows] = await pool.query(
      'SELECT tc.teacher_id, tc.class_id, c.name AS class_name FROM teacher_classes tc JOIN classes c ON tc.class_id = c.id'
    )

    const classMap = {}
    for (const row of tcRows) {
      if (!classMap[row.teacher_id]) classMap[row.teacher_id] = []
      classMap[row.teacher_id].push({ id: row.class_id, name: row.class_name })
    }

    res.json(users.map(u => ({
      id: u.id,
      username: u.username,
      name: u.name,
      role: u.role,
      customRoleName: u.custom_role_name,
      permissions: parsePermissions(u.permissions),
      created_at: u.created_at,
      classes: classMap[u.id] || []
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

    const { username, password, name, role = 'monitor', customRoleName, permissions } = req.body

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
    const permsJson = permissions ? JSON.stringify(permissions) : null
    const [result] = await pool.query(
      'INSERT INTO teachers (username, password, name, role, custom_role_name, permissions) VALUES (?, ?, ?, ?, ?, ?)',
      [username, hashedPassword, name, role, customRoleName || null, permsJson]
    )

    res.status(201).json({
      id: result.insertId,
      username,
      name,
      role,
      customRoleName: customRoleName || null,
      permissions: permissions || null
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
    const { name, role, customRoleName, password, permissions } = req.body

    // 不允许修改自己
    if (parseInt(id) === req.teacherId) {
      return res.status(400).json({ error: '不能修改自己的账号' })
    }

    // 构建更新语句
    const permsJson = permissions ? JSON.stringify(permissions) : null
    let query = 'UPDATE teachers SET name = ?, role = ?, custom_role_name = ?, permissions = ?'
    let params = [name, role, customRoleName || null, permsJson]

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
      'SELECT id, username, name, role, custom_role_name, permissions, created_at FROM teachers WHERE id = ?',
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
      permissions: parsePermissions(user.permissions),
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

// ============ 用户-班级关联 API (仅管理员) ============

// 设置用户的班级列表（全量替换）
router.put('/users/:id/classes', authMiddleware, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: '仅管理员可访问' })
    }

    const { id } = req.params
    const { classIds } = req.body // classIds: number[]

    if (!Array.isArray(classIds)) {
      return res.status(400).json({ error: 'classIds 必须为数组' })
    }

    // 验证用户存在
    const [users] = await pool.query('SELECT id FROM teachers WHERE id = ?', [id])
    if (users.length === 0) {
      return res.status(404).json({ error: '用户不存在' })
    }

    // 事务：先删后插
    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      await conn.query('DELETE FROM teacher_classes WHERE teacher_id = ?', [id])
      if (classIds.length > 0) {
        const values = classIds.map(cid => [id, cid])
        await conn.query('INSERT INTO teacher_classes (teacher_id, class_id) VALUES ?', [values])
      }
      await conn.commit()
    } catch (e) {
      await conn.rollback()
      throw e
    } finally {
      conn.release()
    }

    // 返回更新后的班级列表
    const [rows] = await pool.query(
      'SELECT tc.class_id, c.name FROM teacher_classes tc JOIN classes c ON tc.class_id = c.id WHERE tc.teacher_id = ?',
      [id]
    )

    res.json(rows.map(r => ({ id: r.class_id, name: r.name })))
  } catch (error) {
    console.error('设置用户班级错误:', error)
    res.status(500).json({ error: '设置班级失败' })
  }
})

// 获取当前用户关联的班级ID列表
router.get('/me/classes', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT class_id FROM teacher_classes WHERE teacher_id = ?',
      [req.teacherId]
    )
    res.json(rows.map(r => r.class_id))
  } catch (error) {
    console.error('获取用户班级错误:', error)
    res.status(500).json({ error: '获取班级失败' })
  }
})

export default router
