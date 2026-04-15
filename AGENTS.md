# 论坛系统 (Forum System)

一个类似 Reddit/V2EX 的网页版论坛系统，支持用户发帖、评论、点赞、登录注册等功能。

## 技术栈

### 前端
- **React 19** + **TypeScript** - UI框架
- **Vite 7** - 构建工具
- **Tailwind CSS** - 样式框架
- **React Router 7** - 路由管理
- **Zustand** - 状态管理
- **Axios** - HTTP请求库

### 后端
- **Node.js** + **Express** - 服务端框架
- **JWT** - 用户认证
- **bcryptjs** - 密码加密
- **内存数据库** - 数据存储（演示用）

## 项目结构

```
/workspace/projects/
├── src/                          # 前端源码
│   ├── api/                      # API调用
│   │   └── index.ts             # API客户端
│   ├── components/              # React组件
│   │   ├── Layout.tsx           # 页面布局
│   │   └── PostCard.tsx          # 帖子卡片
│   ├── pages/                    # 页面组件
│   │   ├── Home.tsx             # 首页
│   │   ├── Login.tsx            # 登录页
│   │   ├── Register.tsx         # 注册页
│   │   ├── PostDetail.tsx       # 帖子详情
│   │   ├── CreatePost.tsx       # 创建帖子
│   │   ├── Profile.tsx          # 个人主页
│   │   └── NotFound.tsx         # 404页面
│   ├── stores/                   # 状态管理
│   │   └── index.ts             # Zustand store
│   ├── types/                    # TypeScript类型
│   │   └── index.ts
│   ├── index.tsx                # 入口文件
│   ├── index.css                 # 全局样式
│   └── App.tsx                  # 根组件
├── server/                       # 后端源码
│   └── src/
│       ├── db-memory.ts         # 内存数据库
│       ├── index.ts             # 服务入口
│       ├── middleware/          # 中间件
│       │   └── auth.ts          # JWT认证
│       └── routes/              # API路由
│           ├── auth.ts          # 用户认证
│           ├── users.ts         # 用户管理
│           ├── posts.ts         # 帖子管理
│           ├── comments.ts      # 评论管理
│           └── likes.ts         # 点赞管理
├── index.html                    # HTML入口
├── vite.config.ts               # Vite配置
└── package.json                 # 依赖管理
```

## 启动指南

### 前置要求
- Node.js 18+
- pnpm 包管理器

### 1. 启动后端服务器

```bash
cd /workspace/projects/server
pnpm install
pnpm dev
```

后端服务将运行在 `http://localhost:5001`

### 2. 启动前端开发服务器

```bash
cd /workspace/projects
pnpm install
pnpm dev
```

前端服务将运行在 `http://localhost:5000`

### 3. 访问应用

打开浏览器访问 `http://localhost:5000`

## API 文档

### 认证接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/auth/register | 用户注册 | 否 |
| POST | /api/auth/login | 用户登录 | 否 |
| GET | /api/users/me | 获取当前用户 | 是 |

### 帖子接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/posts | 获取帖子列表 | 否 |
| GET | /api/posts/:id | 获取帖子详情 | 否 |
| POST | /api/posts | 创建帖子 | 是 |
| PUT | /api/posts/:id | 更新帖子 | 是 |
| DELETE | /api/posts/:id | 删除帖子 | 是 |

### 评论接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/comments/post/:postId | 获取帖子评论 | 否 |
| POST | /api/comments | 创建评论 | 是 |
| DELETE | /api/comments/:id | 删除评论 | 是 |

### 点赞接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/likes/:postId | 点赞帖子 | 是 |
| DELETE | /api/likes/:postId | 取消点赞 | 是 |

## 功能特性

### 已实现
- ✅ 用户注册/登录/登出
- ✅ JWT用户认证
- ✅ 发布帖子
- ✅ 帖子列表（分页）
- ✅ 帖子详情
- ✅ 评论帖子
- ✅ 点赞/取消点赞
- ✅ 个人主页
- ✅ 帖子删除（仅作者）
- ✅ 评论删除（仅作者）
- ✅ 响应式UI设计

### 注意事项
- 当前使用内存数据库存储数据，**重启服务后数据会丢失**
- 生产环境建议替换为PostgreSQL数据库
- API代理配置在 `vite.config.ts` 中

## 开发命令

```bash
# 安装依赖
pnpm install

# 开发模式
pnpm dev

# 生产构建
pnpm build

# 预览生产版本
pnpm preview
```
