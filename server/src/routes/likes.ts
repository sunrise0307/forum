import { Router, Request, Response } from 'express';
import * as db from '../db-pg';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// 点赞帖子
router.post('/:postId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const post = await db.getPostById(req.params.postId);
    if (!post) {
      return res.status(404).json({ error: '帖子不存在' });
    }

    const result = await db.likePost(req.params.postId, req.user!.userId);

    if (!result.success) {
      return res.status(400).json({ error: '已经点赞过了' });
    }

    res.status(201).json({
      like_count: result.likeCount,
    });
  } catch (error) {
    console.error('点赞错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 取消点赞
router.delete('/:postId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const result = await db.unlikePost(req.params.postId, req.user!.userId);

    if (!result.success) {
      return res.status(400).json({ error: '还没有点赞' });
    }

    res.json({
      message: '取消点赞成功',
      like_count: result.likeCount,
    });
  } catch (error) {
    console.error('取消点赞错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
