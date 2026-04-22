#!/bin/bash

# 课堂点名系统启动脚本

echo "🚀 启动课堂点名系统..."

# 启动后端
echo "📦 启动后端服务..."
cd "$(dirname "$0")/backend" && npm start &
BACKEND_PID=$!

# 等待后端启动
sleep 2

# 启动前端
echo "🎨 启动前端服务..."
cd "$(dirname "$0")" && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ 服务已启动!"
echo "   前端: http://localhost:5173"
echo "   后端: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待退出
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
