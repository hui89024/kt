import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import classRoutes from './routes/classes.js'
import studentRoutes from './routes/students.js'
import sessionRoutes from './routes/sessions.js'
import statsRoutes from './routes/stats.js'
import phoneDutyRoutes from './routes/phoneDuty.js'
import scheduleRoutes from './routes/schedules.js'
import timeSlotRoutes from './routes/timeSlots.js'
import { initDatabase } from './config/init.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// 获取 __dirname 等效路径
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 中间件
app.use(cors())
app.use(express.json())

// API 路由
app.use('/api/auth', authRoutes)
app.use('/api/classes', classRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/phone-duty', phoneDutyRoutes)
app.use('/api/schedules', scheduleRoutes)
app.use('/api/time-slots', timeSlotRoutes)

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

// 提供前端静态文件（生产环境）
const distPath = path.join(__dirname, '../../dist')
app.use(express.static(distPath))

// 所有未匹配的路由返回 index.html（支持 SPA）
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

// 初始化数据库并启动
async function start() {
  try {
    await initDatabase()
    console.log('✅ 数据库初始化成功')
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 服务器运行在 http://0.0.0.0:${PORT}`)
      console.log(`📁 前端页面: http://localhost:${PORT}`)
      console.log(`🔌 API 接口: http://localhost:${PORT}/api`)
    })
  } catch (error) {
    console.error('❌ 启动失败:', error.message)
    process.exit(1)
  }
}

start()
