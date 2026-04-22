# 课堂点名系统

一个移动端友好的班级课堂点名系统，支持三种点名模式。

## 技术栈

### 前端
- Vue 3 + Composition API
- Vue Router 4
- Pinia (状态管理)
- Axios
- Tailwind CSS
- Chart.js

### 后端
- Node.js + Express
- MySQL
- JWT 认证
- bcrypt 密码加密

## 快速启动

### 1. 安装依赖

```bash
# 前端依赖
npm install

# 后端依赖
cd backend && npm install
```

### 2. 配置数据库

编辑 `backend/.env` 文件，配置数据库连接：

```
DB_HOST=your_mysql_host
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=attendance_db
JWT_SECRET=your_jwt_secret
```

### 3. 启动服务

```bash
# 终端1: 启动后端 (端口 3000)
cd backend && npm start

# 终端2: 启动前端开发服务器 (端口 5173)
npm run dev
```

### 4. 访问应用

打开浏览器访问 http://localhost:5173

## 功能特性

- ✅ 用户注册/登录 (JWT 认证)
- ✅ 班级管理 (CRUD)
- ✅ 学生管理 (单个添加/批量导入)
- ✅ 三种点名模式:
  - 逐一点名 - 逐个学生点名
  - 随机抽点 - 随机抽取学生
  - 全局签到 - 全班一起签到
- ✅ 历史记录查看
- ✅ 班级出勤统计
- ✅ 暗色主题
- ✅ 移动端优化

## 项目结构

```
├── src/                    # 前端源码
│   ├── api/               # API 请求封装
│   ├── assets/            # 静态资源
│   ├── components/        # 通用组件
│   ├── router/            # 路由配置
│   ├── stores/            # Pinia 状态管理
│   ├── views/             # 页面组件
│   └── main.js            # 入口文件
│
├── backend/               # 后端源码
│   └── src/
│       ├── config/        # 配置文件
│       ├── controllers/   # 控制器
│       ├── middleware/    # 中间件
│       ├── routes/        # 路由
│       └── app.js         # 入口文件
│
└── dist/                  # 前端构建产物
```
