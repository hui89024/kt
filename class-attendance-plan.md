# 班级课堂点名系统 — 项目规划文档

> **版本**：v1.0
> **日期**：2026-04-22
> **作者**：AI 辅助规划

---

## 一、项目概述

| 项目属性 | 说明 |
|---|---|
| **系统名称** | 课堂点名系统 |
| **使用对象** | 老师（管理端） |
| **使用设备** | 手机 / 平板 / PC（移动端优先） |
| **部署方式** | Vue 3 SPA + Node.js API + MySQL |
| **核心目标** | 移动端友好的网页点名工具，三种点名模式，数据持久化 |

---

## 二、技术架构

```
┌─────────────────────────────────────────────┐
│                 前端（Vue 3）                │
│  Vue Router │ Pinia │ Axios │ Tailwind CSS  │
│              Vite 构建工具                   │
└──────────────────┬──────────────────────────┘
                   │ HTTP REST API
┌──────────────────▼──────────────────────────┐
│               后端（Node.js）               │
│  Express │ mysql2 │ JWT │ bcrypt          │
└──────────────────┬──────────────────────────┘
                   │ SQL
┌──────────────────▼──────────────────────────┐
│               数据库（MySQL）                │
└─────────────────────────────────────────────┘
```

### 技术选型理由

| 层级 | 技术 | 理由 |
|---|---|---|
| 前端框架 | Vue 3 + Composition API | 轻量、文档完善、与 Tailwind 配合良好 |
| 状态管理 | Pinia | Vue 3 官方推荐，比 Vuex 更简洁 |
| HTTP 客户端 | Axios | 拦截器、请求取消等生态成熟 |
| CSS 框架 | Tailwind CSS | 原子化样式，移动端适配快 |
| 构建工具 | Vite | 极速 HMR，开发体验好 |
| 后端框架 | Express | 轻量灵活，Vue 生态标配 |
| 数据库 | MySQL | 成熟稳定，简单查询性能足够 |
| 身份认证 | JWT + bcrypt | 无状态认证，适合 SPA |

---

## 三、数据库设计

### 3.1 表结构总览

```
teachers ──┬── classes ──┬── students ── attendance_records
           │             │
           │             └── attendance_sessions ── attendance_records
           │
           └── classes（多对一）
```

### 3.2 详细字段

#### 表 1：`teachers` 老师表
| 字段名 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | 主键 |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 登录账号 |
| password | VARCHAR(255) | NOT NULL | bcrypt 加密密码 |
| name | VARCHAR(50) | NOT NULL | 姓名 |
| created_at | DATETIME | DEFAULT NOW() | 创建时间 |

#### 表 2：`classes` 班级表
| 字段名 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | 主键 |
| teacher_id | INT | FK → teachers.id | 所属老师 |
| name | VARCHAR(100) | NOT NULL | 班级名称 |
| description | VARCHAR(255) | | 备注描述 |
| created_at | DATETIME | DEFAULT NOW() | 创建时间 |

#### 表 3：`students` 学生表
| 字段名 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | 主键 |
| class_id | INT | FK → classes.id | 所属班级 |
| student_no | VARCHAR(50) | | 学号（可选） |
| name | VARCHAR(50) | NOT NULL | 姓名 |
| sort_order | INT | DEFAULT 0 | 排列顺序 |
| created_at | DATETIME | DEFAULT NOW() | 创建时间 |

#### 表 4：`attendance_sessions` 点名场次表
| 字段名 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | 主键 |
| class_id | INT | FK → classes.id | 班级 |
| teacher_id | INT | FK → teachers.id | 老师 |
| title | VARCHAR(100) | | 课次名称（如"第5周周三"） |
| mode | ENUM('sequential','random','batch') | NOT NULL | 点名模式 |
| date | DATE | NOT NULL | 上课日期 |
| total_count | INT | DEFAULT 0 | 应到人数 |
| present_count | INT | DEFAULT 0 | 实到人数 |
| status | ENUM('active','finished') | DEFAULT 'active' | 状态 |
| created_at | DATETIME | DEFAULT NOW() | 创建时间 |

#### 表 5：`attendance_records` 出勤明细表
| 字段名 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | 主键 |
| session_id | INT | FK → attendance_sessions.id | 所属场次 |
| student_id | INT | FK → students.id | 学生 |
| status | ENUM('present','absent','late','leave') | NOT NULL | 出勤状态 |
| note | VARCHAR(255) | | 备注 |
| recorded_at | DATETIME | DEFAULT NOW() | 记录时间 |

> **状态说明**：
> - `present`：出勤
> - `absent`：缺勤
> - `late`：迟到
> - `leave`：请假

---

## 四、功能模块说明

### 4.1 身份认证

- 账号密码登录，JWT Token 鉴权
- Token 存储于 localStorage，7 天有效期
- 请求头携带 `Authorization: Bearer <token>`
- 未登录访问受保护路由 → 自动跳转登录页
- 注册接口（可选，第一个老师自己注册）

### 4.2 班级管理

- 班级列表：卡片展示，显示班级名称、学生人数
- 新建班级：输入班级名称 + 备注
- 编辑班级：修改班级名称和备注
- 删除班级：二次确认，级联删除学生（需慎重）
- 点击班级进入班级详情页

### 4.3 学生管理

- 查看学生列表：姓名、学号、当前出勤状态
- 手动添加学生：输入姓名（+ 学号）
- 批量导入：粘贴多行文本（每行一个姓名），自动逐条创建
- 编辑学生：修改姓名、学号
- 删除学生：二次确认
- 调整顺序：上下拖拽或设置序号
- 按姓名/学号搜索

### 4.4 点名 — 三种模式

#### 🎯 模式一：逐一点名（Sequential）

```
进入 → 显示第1个学生大卡片 → 选择状态 → 自动跳转下一人 → … → 全部完成 → 汇总页
```

- 顶部进度条：`已点名 X / Y 人`
- 学生姓名大字居中展示（≥ 36px）
- 四个操作按钮一字排开：

| 按钮 | 状态 | 颜色 |
|---|---|---|
| 出勤 | present | 绿色 |
| 缺勤 | absent | 红色 |
| 迟到 | late | 黄色 |
| 请假 | leave | 蓝色 |

- 支持手势：左右滑动切换上一人/下一人
- 支持快捷键：键盘 1/2/3/4（PC 端）
- 未点完退出：提示"还有 N 人未点名，是否保存并退出"
- 点完自动进入结果汇总页

#### 🎲 模式二：随机抽点（Random）

```
点击"开始抽取" → 滚动动画随机筛选 → 停下展示结果 → 标记状态 → 继续抽或结束
```

- 抽取动画：屏幕中央滚动展示多个姓名（3~5 个循环显示）
- 速度由快到慢，自然减速（模拟抽签效果），约 2~3 秒停止
- 已抽过的学生默认不再重复抽（除非重置）
- 可中途点击"停止并保存"退出
- 抽取完成后展示：抽取人数统计 + 各状态分布

#### ✅ 模式三：全局签到（Batch）

```
进入 → 全班学生网格展示 → 点击切换状态 → 底部提交按钮
```

- 网格布局：2~3 列展示（响应式）
- 状态颜色区分：
  - 绿色底：出勤（present）
  - 红色底：缺勤（absent）
  - 黄色底：迟到（late）
  - 蓝色底：请假（leave）
  - 灰色底：未标记（默认）
- 默认状态：全员出勤（present）
- 点击卡片循环切换状态
- 支持按姓名搜索/筛选
- 底部固定「提交签到」按钮
- 提交后跳转到结果汇总页

### 4.5 点名结果汇总页

每次点名完成后展示：

- 基本信息：班级、日期、课次名称、点名模式
- 统计卡片：应到人数、实到人数、缺勤人数、请假人数
- 缺勤学生名单（醒目提示）
- 操作按钮：查看详情 / 继续点名 / 返回首页

### 4.6 历史记录

- 记录列表：按日期倒序，显示每次点名的关键信息
- 支持按班级筛选
- 点击进入详情：查看本次点名的完整出勤明细
- 支持删除历史记录

### 4.7 统计分析

- **班级出勤率趋势图**：近 30 天出勤率折线图（Chart.js）
- **学生个人出勤率**：每个学生的出勤/缺勤/迟到/请假统计
- **班级对比**（多班级时）：各班出勤率横向对比
- 数据可导出为文本格式

### 4.8 设置页

- 修改个人信息（姓名）
- 修改登录密码
- 切换亮色/暗色主题
- 退出登录

---

## 五、页面路由规划

| 路径 | 页面 | 权限 |
|---|---|---|
| `/login` | 登录页 | 公开 |
| `/` | 首页（班级列表） | 需登录 |
| `/classes/:id` | 班级详情（学生列表） | 需登录 |
| `/classes/:id/attend` | 选择点名模式 | 需登录 |
| `/attend/sequential/:sessionId` | 逐一点名 | 需登录 |
| `/attend/random/:sessionId` | 随机抽点 | 需登录 |
| `/attend/batch/:sessionId` | 全局签到 | 需登录 |
| `/sessions/:id/result` | 点名结果汇总 | 需登录 |
| `/records` | 历史记录列表 | 需登录 |
| `/records/:id` | 历史记录详情 | 需登录 |
| `/stats/:classId` | 班级统计分析 | 需登录 |
| `/settings` | 设置页 | 需登录 |

---

## 六、API 接口规划

### 6.1 认证

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/auth/login` | 登录，返回 JWT |
| POST | `/api/auth/register` | 注册（可选） |
| GET | `/api/auth/me` | 获取当前用户信息 |

### 6.2 班级

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/classes` | 获取班级列表（含学生人数） |
| POST | `/api/classes` | 创建班级 |
| PUT | `/api/classes/:id` | 更新班级 |
| DELETE | `/api/classes/:id` | 删除班级（含学生） |

### 6.3 学生

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/classes/:classId/students` | 获取班级学生列表 |
| POST | `/api/classes/:classId/students` | 添加学生（单个） |
| POST | `/api/classes/:classId/students/batch` | 批量导入学生 |
| PUT | `/api/students/:id` | 更新学生 |
| DELETE | `/api/students/:id` | 删除学生 |
| PUT | `/api/classes/:classId/students/sort` | 批量更新排序 |

### 6.4 点名场次

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/sessions` | 创建点名场次 |
| GET | `/api/sessions` | 获取历史记录列表 |
| GET | `/api/sessions/:id` | 获取场次详情 |
| PUT | `/api/sessions/:id` | 更新场次（如结束点名） |
| DELETE | `/api/sessions/:id` | 删除场次 |

### 6.5 出勤记录

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/sessions/:sessionId/records` | 提交/更新出勤记录 |
| GET | `/api/sessions/:sessionId/records` | 获取某场次全部出勤明细 |
| PUT | `/api/records/:id` | 更新单条出勤记录 |

### 6.6 统计

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/stats/class/:id` | 班级统计数据 |
| GET | `/api/stats/class/:id/trend` | 班级出勤率趋势 |
| GET | `/api/stats/student/:id` | 学生个人出勤统计 |

---

## 七、移动端适配要点

| 要点 | 实现方案 |
|---|---|
| 触控友好 | 所有按钮高度 ≥ 48px，字号 ≥ 16px |
| 单手操作 | 核心操作按钮置于屏幕下半区 |
| 防误触 | 删除操作需二次确认弹窗 |
| 姓名展示 | 点名页姓名字体 ≥ 36px |
| 手势支持 | 逐一点名支持左右滑动切换 |
| 适配刘海屏 | 使用 CSS `env(safe-area-inset-bottom)` |
| 横竖屏 | 主要针对竖屏优化，PC 端自适应 |
| PWA | manifest.json + Service Worker，可添加到主屏幕 |

---

## 八、开发阶段

### Phase 1 — 基础框架（P0）
- [ ] 项目脚手架搭建（Vue 3 + Vite + Tailwind）
- [ ] 后端 Express + MySQL 联调
- [ ] 登录认证（JWT）
- [ ] 班级 CRUD
- [ ] 学生 CRUD

### Phase 2 — 核心点名功能（P0）
- [ ] 点名场次创建
- [ ] 逐一点名模式
- [ ] 随机抽点模式
- [ ] 全局签到模式
- [ ] 结果汇总页

### Phase 3 — 记录与统计（P1）
- [ ] 历史记录列表
- [ ] 记录详情查看
- [ ] 班级出勤趋势图（Chart.js）
- [ ] 学生个人出勤统计

### Phase 4 — 体验优化（P2）
- [ ] 暗色主题切换
- [ ] 批量导入学生
- [ ] 记录导出（文本）
- [ ] PWA 配置
- [ ] 随机抽点动画优化

---

## 九、目录结构（参考）

```
前端（frontend/）
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/        # 通用组件（按钮、卡片、弹窗）
│   │   ├── layout/       # 布局组件（导航栏、侧边栏）
│   │   └── attend/       # 点名相关组件
│   ├── views/
│   │   ├── Login.vue
│   │   ├── Home.vue
│   │   ├── ClassDetail.vue
│   │   ├── Attend.vue
│   │   ├── RecordList.vue
│   │   └── Stats.vue
│   ├── router/index.js
│   ├── stores/            # Pinia store
│   ├── api/               # Axios 封装
│   └── App.vue
├── index.html
└── vite.config.js

后端（backend/）
├── src/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── classes.js
│   │   ├── students.js
│   │   ├── sessions.js
│   │   └── stats.js
│   ├── controllers/
│   ├── models/            # SQL 或 ORM
│   ├── middleware/        # JWT 验证等
│   ├── config/            # 数据库配置
│   └── app.js
├── .env
└── package.json
```

---

## 十、非功能性需求

| 需求 | 说明 |
|---|---|
| **响应速度** | 页面切换 ≤ 200ms，API 响应 ≤ 500ms |
| **离线体验** | 不要求离线可用，但 API 超时应给出友好提示 |
| **数据安全** | 密码 bcrypt 加密，JWT 有效期控制 |
| **可维护性** | 代码规范，注释清晰，接口文档完备 |
| **兼容性** | iOS Safari、Android Chrome、现代浏览器 |

---

*本文档为初始规划，随着开发推进，细节可能调整。*
