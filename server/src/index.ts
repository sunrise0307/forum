import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './init-db';

// 路由
import authRoutes from './routes/auth';
import usersRoutes from './routes/users';
import postRoutes from './routes/posts';
import commentRoutes from './routes/comments';
import likeRoutes from './routes/likes';

const app = express();
const PORT = process.env.PORT || 5001;

// 中间件
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 路由挂载
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/likes', likeRoutes);

// 404 处理
app.use((req, res) => {
  res.status(404).json({ error: 'API路由不存在' });
});

// 错误处理中间件
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('未处理的错误:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

// 初始化数据库并启动服务器
async function start() {
  try {
    // 初始化数据库表
    await initializeDatabase();
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
      console.log(`📡 使用 PostgreSQL 数据库`);
      console.log(`📡 API 端点:`);
      console.log(`   - GET  /api/health - 健康检查`);
      console.log(`   - POST /api/auth/register - 用户注册`);
      console.log(`   - POST /api/auth/login - 用户登录`);
      console.log(`   - GET  /api/users/me - 获取当前用户`);
      console.log(`   - GET  /api/posts - 获取帖子列表`);
      console.log(`   - GET  /api/posts/:id - 获取帖子详情`);
      console.log(`   - POST /api/posts - 创建帖子`);
      console.log(`   - PUT  /api/posts/:id - 更新帖子`);
      console.log(`   - DELETE /api/posts/:id - 删除帖子`);
      console.log(`   - GET  /api/comments/post/:postId - 获取评论列表`);
      console.log(`   - POST /api/comments - 创建评论`);
      console.log(`   - DELETE /api/comments/:id - 删除评论`);
      console.log(`   - POST /api/likes/:postId - 点赞`);
      console.log(`   - DELETE /api/likes/:postId - 取消点赞`);
    });
  } catch (error) {
    console.error('❌ 启动服务器失败:', error);
    process.exit(1);
  }
}

start();

export default app;
