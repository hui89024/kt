import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录' })
  }

  const token = authHeader.substring(7)
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.userId
    req.teacherId = decoded.teacherId
    req.role = decoded.role || 'monitor' // 默认为班委
    req.userRole = decoded.role || 'monitor' // 兼容 userRole 命名
    req.permissions = decoded.permissions || null // 权限配置
    next()
  } catch {
    return res.status(401).json({ error: 'Token 已过期' })
  }
}

// 仅管理员可访问的中间件
export function adminMiddleware(req, res, next) {
  if (req.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' })
  }
  next()
}

// 权限检查中间件（管理员默认拥有所有权限）
// permission: 'attendance' | 'phoneDuty' | 'viewData'
export function permissionMiddleware(permission) {
  return (req, res, next) => {
    // 管理员拥有所有权限
    if (req.role === 'admin') return next()
    
    // 检查权限配置
    const perms = req.permissions
    if (!perms || !perms[permission]) {
      return res.status(403).json({ error: '暂无权访问' })
    }
    next()
  }
}
