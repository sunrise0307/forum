import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as db from '../db-pg';

const router = Router();

// 注册请求体验证
const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

// 登录请求体验证
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// 注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);
    
    // 检查邮箱是否已存在
    const existingUser = await db.findUserByEmail(data.email);
    if (existingUser) {
      return res.status(400).json({ error: '该邮箱已被注册' });
    }
    
    const user = await db.createUser(data.username, data.email, data.password);
    const token = db.generateToken({ userId: user.id, username: user.username });

    res.status(201).json({
      message: '注册成功',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        bio: user.bio,
        created_at: user.created_at,
      },
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: '输入验证失败', details: error.errors });
    }
    console.error('注册错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);

    const user = await db.findUserByEmail(data.email);
    if (!user) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }

    const isValid = await db.verifyPassword(data.password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }

    const token = db.generateToken({ userId: user.id, username: user.username });

    res.json({
      message: '登录成功',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        bio: user.bio,
        created_at: user.created_at,
      },
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: '输入验证失败', details: error.errors });
    }
    console.error('登录错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
