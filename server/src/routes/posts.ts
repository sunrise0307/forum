import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as db from '../db-pg';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth';

const router = Router();

// 创建帖子验证
const createPostSchema = z.object({
  title: z.string().min(1).max(255),
  content: z.string().min(1),
});

// 更新帖子验证
const updatePostSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.string().min(1).optional(),
});

// 获取帖子列表
router.get('/', optionalAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const { posts: rawPosts, total } = await db.getPosts(page, limit);
    
    // 获取用户点赞状态
    const userLikedIds = req.user ? await db.getUserLikedPostIds(req.user.userId) : new Set<string>();

    // 获取每个帖子的作者信息和统计
    const posts = await Promise.all(rawPosts.map(async (post) => {
      const author = await db.findUserById(post.user_id);
      return {
        id: post.id,
        title: post.title,
        content: post.content,
        created_at: post.created_at,
        updated_at: post.updated_at,
        author_id: post.user_id,
        author_username: author?.username || 'Unknown',
        author_avatar: author?.avatar_url,
        like_count: await db.getLikeCount(post.id),
        comment_count: await db.getCommentCount(post.id),
        is_liked: userLikedIds.has(post.id),
      };
    }));

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('获取帖子列表错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取单个帖子
router.get('/:id', optionalAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const post = await db.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: '帖子不存在' });
    }

    const author = await db.findUserById(post.user_id);
    const isLiked = req.user ? await db.isPostLikedByUser(post.id, req.user.userId) : false;

    res.json({
      post: {
        id: post.id,
        title: post.title,
        content: post.content,
        created_at: post.created_at,
        updated_at: post.updated_at,
        author_id: post.user_id,
        author_username: author?.username || 'Unknown',
        author_avatar: author?.avatar_url,
        like_count: await db.getLikeCount(post.id),
        comment_count: await db.getCommentCount(post.id),
        is_liked: isLiked,
      },
    });
  } catch (error) {
    console.error('获取帖子详情错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 创建帖子
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = createPostSchema.parse(req.body);

    const post = await db.createPost(req.user!.userId, data.title, data.content);
    const author = await db.findUserById(req.user!.userId);

    res.status(201).json({
      post: {
        id: post.id,
        title: post.title,
        content: post.content,
        created_at: post.created_at,
        updated_at: post.updated_at,
        author_id: post.user_id,
        author_username: author?.username || 'Unknown',
        author_avatar: author?.avatar_url,
        like_count: 0,
        comment_count: 0,
        is_liked: false,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: '输入验证失败', details: error.errors });
    }
    console.error('创建帖子错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新帖子
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = updatePostSchema.parse(req.body);
    const existingPost = await db.getPostById(req.params.id);

    if (!existingPost) {
      return res.status(404).json({ error: '帖子不存在' });
    }

    if (existingPost.user_id !== req.user!.userId) {
      return res.status(403).json({ error: '无权限修改此帖子' });
    }

    const updatedPost = await db.updatePost(req.params.id, data);
    res.json({ post: updatedPost });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: '输入验证失败', details: error.errors });
    }
    console.error('更新帖子错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 删除帖子
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const existingPost = await db.getPostById(req.params.id);

    if (!existingPost) {
      return res.status(404).json({ error: '帖子不存在' });
    }

    if (existingPost.user_id !== req.user!.userId) {
      return res.status(403).json({ error: '无权限删除此帖子' });
    }

    await db.deletePost(req.params.id);
    res.json({ message: '帖子已删除' });
  } catch (error) {
    console.error('删除帖子错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取用户发布的帖子
router.get('/user/:userId', optionalAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const userPosts = await db.getPostsByUserId(req.params.userId);
    const userLikedIds = req.user ? await db.getUserLikedPostIds(req.user.userId) : new Set<string>();
    const author = await db.findUserById(req.params.userId);

    const posts = await Promise.all(userPosts.map(async (post) => ({
      id: post.id,
      title: post.title,
      content: post.content,
      created_at: post.created_at,
      updated_at: post.updated_at,
      author_id: post.user_id,
      author_username: author?.username || 'Unknown',
      author_avatar: author?.avatar_url,
      like_count: await db.getLikeCount(post.id),
      comment_count: await db.getCommentCount(post.id),
      is_liked: userLikedIds.has(post.id),
    })));

    res.json({
      posts,
      pagination: {
        page: 1,
        limit: posts.length,
        total: posts.length,
        totalPages: 1,
      },
    });
  } catch (error) {
    console.error('获取用户帖子错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
