#!/bin/bash
app_env=${1:-production}

# 获取脚本所在目录的绝对路径
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR"

echo "========================================"
echo "    课堂点名系统启动脚本"
echo "========================================"
echo "工作目录: $SCRIPT_DIR"
echo "环境: $app_env"

# 生产环境
if [ "$app_env" = "production" ] || [ "$app_env" = "prod" ] || [ -z "$app_env" ]; then
    echo ""
    echo "🚀 生产环境模式..."

    # 安装后端依赖
    echo ""
    echo "📦 安装后端依赖..."
    cd "$BACKEND_DIR"
    if [ -f "package.json" ]; then
        npm install --production=false
        if [ $? -ne 0 ]; then
            echo "❌ 后端依赖安装失败"
            exit 1
        fi
        echo "✅ 后端依赖安装完成"
    else
        echo "❌ 未找到 package.json"
        exit 1
    fi

    # 检查前端构建产物
    echo ""
    if [ ! -f "$FRONTEND_DIR/dist/index.html" ]; then
        echo "📦 构建前端..."
        cd "$FRONTEND_DIR"
        npm install
        npm run build
        if [ $? -ne 0 ]; then
            echo "❌ 前端构建失败"
            exit 1
        fi
        echo "✅ 前端构建完成"
    else
        echo "✅ 前端构建产物已存在"
    fi

    # 启动后端服务
    echo ""
    echo "🔧 启动后端服务 (端口 3000)..."
    cd "$BACKEND_DIR"
    node src/app.js > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    sleep 2

    # 检查后端是否启动成功
    if ps -p $BACKEND_PID > /dev/null; then
        echo "✅ 后端服务启动成功 (PID: $BACKEND_PID)"
    else
        echo "❌ 后端服务启动失败"
        cat /tmp/backend.log
        exit 1
    fi

    # 启动前端静态服务
    echo ""
    echo "🌐 启动前端静态服务 (端口 3001)..."
    cd "$FRONTEND_DIR"
    npx serve dist -l 3001 -s > /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!
    sleep 2

    # 检查前端是否启动成功
    if ps -p $FRONTEND_PID > /dev/null; then
        echo "✅ 前端服务启动成功 (PID: $FRONTEND_PID)"
    else
        echo "❌ 前端服务启动失败"
        cat /tmp/frontend.log
        exit 1
    fi

    echo ""
    echo "========================================"
    echo "✅ 所有服务已启动成功！"
    echo "   - 后端 API: http://localhost:3000"
    echo "   - 前端页面: http://localhost:3001"
    echo "========================================"
    echo ""
    echo "日志位置:"
    echo "   - 后端日志: /tmp/backend.log"
    echo "   - 前端日志: /tmp/frontend.log"

    # 处理信号，优雅关闭
    cleanup() {
        echo "正在关闭服务..."
        kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
        exit 0
    }
    trap cleanup SIGTERM SIGINT

    # 保持运行
    wait

# 开发环境
else
    echo ""
    echo "🔧 开发环境模式..."

    # 安装前端依赖
    echo ""
    echo "📦 安装前端依赖..."
    cd "$FRONTEND_DIR" && npm install

    # 安装后端依赖
    echo ""
    echo "📦 安装后端依赖..."
    cd "$BACKEND_DIR" && npm install

    # 启动后端
    echo ""
    echo "🔧 启动后端服务..."
    cd "$BACKEND_DIR" && npm run dev &
    BACKEND_PID=$!

    # 启动前端
    echo "🔧 启动前端服务..."
    cd "$FRONTEND_DIR" && npm run dev &
    FRONTEND_PID=$!

    wait
fi
