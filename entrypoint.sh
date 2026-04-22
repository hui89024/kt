#!/bin/bash
app_env=${1:-production}

# 获取脚本所在目录的绝对路径
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR"

# ============================================
# 课堂点名系统启动脚本
# ============================================

# 开发环境
dev_commands() {
    echo "🔧 开发环境模式..."

    # 安装前端依赖
    echo "安装前端依赖..."
    cd "$FRONTEND_DIR" && npm install

    # 安装后端依赖
    echo "安装后端依赖..."
    cd "$BACKEND_DIR" && npm install

    # 启动后端
    echo "启动后端服务..."
    cd "$BACKEND_DIR" && npm run dev &
    BACKEND_PID=$!

    # 启动前端
    echo "启动前端服务..."
    cd "$FRONTEND_DIR" && npm run dev &
    FRONTEND_PID=$!

    # 等待进程
    wait
}

# 生产环境
prod_commands() {
    echo "🚀 生产环境模式..."

    # 检查前端构建产物
    if [ ! -d "$FRONTEND_DIR/dist" ] || [ ! -f "$FRONTEND_DIR/dist/index.html" ]; then
        echo "⚠️ 前端构建产物不存在，正在构建..."
        cd "$FRONTEND_DIR" && npm install && npm run build
    else
        echo "✅ 前端构建产物已存在"
    fi

    # 安装后端依赖
    echo "安装后端依赖..."
    cd "$BACKEND_DIR" && npm install

    # 启动后端服务
    echo "启动后端服务 (端口 3000)..."
    cd "$BACKEND_DIR" && node src/app.js &
    BACKEND_PID=$!

    # 等待后端启动
    sleep 3

    # 使用静态文件服务器提供前端构建产物
    echo "启动前端静态服务 (端口 3001)..."
    cd "$FRONTEND_DIR" && npx serve -s dist -l 3001 &
    FRONTEND_PID=$!

    # 处理信号，优雅关闭
    cleanup() {
        echo "正在关闭服务..."
        kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
        exit 0
    }
    trap cleanup SIGTERM SIGINT

    # 保持运行
    echo "========================================"
    echo "✅ 服务已启动"
    echo "   - 后端 API: http://localhost:3000"
    echo "   - 前端页面: http://localhost:3001"
    echo "========================================"
    wait
}

# 根据环境选择启动方式
case "$app_env" in
    development|dev)
        echo "========================================"
        echo "    课堂点名系统 - 开发环境"
        echo "========================================"
        dev_commands
        ;;
    production|prod|"")
        echo "========================================"
        echo "    课堂点名系统 - 生产环境"
        echo "========================================"
        prod_commands
        ;;
    *)
        echo "用法: $0 [development|production]"
        echo "  默认: production"
        exit 1
        ;;
esac
