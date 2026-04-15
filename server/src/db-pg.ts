// PostgreSQL 数据库操作模块
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from './db-postgres';

const JWT_SECRET = process.env.JWT_SECRET || 'forum-secret-key-change-in-production';

// 生成随机ID
function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// 类型定义
export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

// 用户相关函数
export async function createUser(username: string, email: string, password: string): Promise<User> {
  const passwordHash = await bcrypt.hash(password, 10);
  
  const result = await query(
    `INSERT INTO users (id, username, email, password_hash) 
     VALUES ($1, $2, $3, $4) 
     RETURNING *`,
    [generateId(), username, email, passwordHash]
  );

  if (result.rows.length === 0) {
    throw new Error('创建用户失败');
  }

  return result.rows[0];
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
}

export async function findUserById(id: string): Promise<User | undefined> {
  const result = await query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0];
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: { userId: string; username: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: string; username: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; username: string };
  } catch {
    return null;
  }
}

// 帖子相关函数
export function createPost(userId: string, title: string, content: string): Post {
  const id = generateId();
  const result = query(
    `INSERT INTO posts (id, user_id, title, content) VALUES ($1, $2, $3, $4) RETURNING *`,
    [id, userId, title, content]
  );
  return (result as unknown as Promise<{ rows: Post[] }>).then(r => r.rows[0]);
}

export async function getPosts(page: number = 1, limit: number = 20): Promise<{ posts: Post[]; total: number }> {
  const offset = (page - 1) * limit;
  
  const postsResult = await query(
    `SELECT * FROM posts ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  
  const countResult = await query('SELECT COUNT(*) FROM posts');
  const total = parseInt(countResult.rows[0].count);
  
  return { posts: postsResult.rows, total };
}

export async function getPostById(id: string): Promise<Post | undefined> {
  const result = await query('SELECT * FROM posts WHERE id = $1', [id]);
  return result.rows[0];
}

export async function updatePost(id: string, updates: Partial<{ title: string; content: string }>): Promise<Post | undefined> {
  const setClause: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (updates.title) {
    setClause.push(`title = $${idx++}`);
    values.push(updates.title);
  }
  if (updates.content) {
    setClause.push(`content = $${idx++}`);
    values.push(updates.content);
  }
  setClause.push(`updated_at = NOW()`);
  values.push(id);

  const result = await query(
    `UPDATE posts SET ${setClause.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return result.rows[0];
}

export async function deletePost(id: string): Promise<boolean> {
  const result = await query('DELETE FROM posts WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function getPostsByUserId(userId: string): Promise<Post[]> {
  const result = await query(
    'SELECT * FROM posts WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

// 评论相关函数
export async function createComment(postId: string, userId: string, content: string): Promise<Comment> {
  const id = generateId();
  const result = await query(
    `INSERT INTO comments (id, post_id, user_id, content) VALUES ($1, $2, $3, $4) RETURNING *`,
    [id, postId, userId, content]
  );
  return result.rows[0];
}

export async function getCommentsByPostId(postId: string): Promise<Comment[]> {
  const result = await query(
    'SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at ASC',
    [postId]
  );
  return result.rows;
}

export async function deleteComment(id: string): Promise<boolean> {
  const result = await query('DELETE FROM comments WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

// 点赞相关函数
export async function likePost(postId: string, userId: string): Promise<{ success: boolean; likeCount: number }> {
  try {
    const id = generateId();
    await query(
      `INSERT INTO likes (id, post_id, user_id) VALUES ($1, $2, $3)`,
      [id, postId, userId]
    );
    const count = await getLikeCount(postId);
    return { success: true, likeCount: count };
  } catch {
    const count = await getLikeCount(postId);
    return { success: false, likeCount: count };
  }
}

export async function unlikePost(postId: string, userId: string): Promise<{ success: boolean; likeCount: number }> {
  try {
    await query(
      'DELETE FROM likes WHERE post_id = $1 AND user_id = $2',
      [postId, userId]
    );
    const count = await getLikeCount(postId);
    return { success: true, likeCount: count };
  } catch {
    const count = await getLikeCount(postId);
    return { success: false, likeCount: count };
  }
}

export async function getLikeCount(postId: string): Promise<number> {
  const result = await query(
    'SELECT COUNT(*) FROM likes WHERE post_id = $1',
    [postId]
  );
  return parseInt(result.rows[0].count);
}

export async function isPostLikedByUser(postId: string, userId: string): Promise<boolean> {
  const result = await query(
    'SELECT id FROM likes WHERE post_id = $1 AND user_id = $2',
    [postId, userId]
  );
  return result.rows.length > 0;
}

export async function getUserLikedPostIds(userId: string): Promise<Set<string>> {
  const result = await query(
    'SELECT post_id FROM likes WHERE user_id = $1',
    [userId]
  );
  return new Set(result.rows.map((r: { post_id: string }) => r.post_id));
}

export async function getCommentCount(postId: string): Promise<number> {
  const result = await query(
    'SELECT COUNT(*) FROM comments WHERE post_id = $1',
    [postId]
  );
  return parseInt(result.rows[0].count);
}
