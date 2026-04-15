// 内存数据库 - 用于演示论坛系统功能
// 数据存储在内存中，重启服务后数据会丢失
// 生产环境应替换为真实的PostgreSQL数据库

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'forum-secret-key-change-in-production';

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

// 内存存储
class InMemoryDB {
  users: Map<string, User> = new Map();
  posts: Map<string, Post> = new Map();
  comments: Map<string, Comment> = new Map();
  likes: Map<string, Like> = new Map();

  generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}

const db = new InMemoryDB();

// 用户相关函数
export async function createUser(username: string, email: string, password: string): Promise<User> {
  // 检查邮箱是否已存在
  for (const user of db.users.values()) {
    if (user.email === email) {
      throw new Error('该邮箱已被注册');
    }
    if (user.username === username) {
      throw new Error('该用户名已被使用');
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();
  
  const user: User = {
    id: db.generateId(),
    username,
    email,
    password_hash: passwordHash,
    created_at: now,
    updated_at: now,
  };

  db.users.set(user.id, user);
  return user;
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  for (const user of db.users.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return undefined;
}

export async function findUserById(id: string): Promise<User | undefined> {
  return db.users.get(id);
}

// 同步版本
export function findUserByIdSync(id: string): User | undefined {
  return db.users.get(id);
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
  const now = new Date().toISOString();
  
  const post: Post = {
    id: db.generateId(),
    user_id: userId,
    title,
    content,
    created_at: now,
    updated_at: now,
  };

  db.posts.set(post.id, post);
  return post;
}

export function getPosts(page: number = 1, limit: number = 20): { posts: Post[]; total: number } {
  const allPosts = Array.from(db.posts.values())
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  
  const start = (page - 1) * limit;
  const posts = allPosts.slice(start, start + limit);
  
  return { posts, total: allPosts.length };
}

export function getPostById(id: string): Post | undefined {
  return db.posts.get(id);
}

export function updatePost(id: string, updates: Partial<{ title: string; content: string }>): Post | undefined {
  const post = db.posts.get(id);
  if (!post) return undefined;
  
  if (updates.title) post.title = updates.title;
  if (updates.content) post.content = updates.content;
  post.updated_at = new Date().toISOString();
  
  db.posts.set(id, post);
  return post;
}

export function deletePost(id: string): boolean {
  return db.posts.delete(id);
}

export function getPostsByUserId(userId: string): Post[] {
  return Array.from(db.posts.values())
    .filter(p => p.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

// 评论相关函数
export function createComment(postId: string, userId: string, content: string): Comment {
  const now = new Date().toISOString();
  
  const comment: Comment = {
    id: db.generateId(),
    post_id: postId,
    user_id: userId,
    content,
    created_at: now,
    updated_at: now,
  };

  db.comments.set(comment.id, comment);
  return comment;
}

export function getCommentsByPostId(postId: string): Comment[] {
  return Array.from(db.comments.values())
    .filter(c => c.post_id === postId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export function deleteComment(id: string): boolean {
  return db.comments.delete(id);
}

// 点赞相关函数
export function likePost(postId: string, userId: string): { success: boolean; likeCount: number } {
  // 检查是否已经点赞
  for (const like of db.likes.values()) {
    if (like.post_id === postId && like.user_id === userId) {
      return { success: false, likeCount: getLikeCount(postId) };
    }
  }

  const like: Like = {
    id: db.generateId(),
    post_id: postId,
    user_id: userId,
    created_at: new Date().toISOString(),
  };

  db.likes.set(like.id, like);
  return { success: true, likeCount: getLikeCount(postId) };
}

export function unlikePost(postId: string, userId: string): { success: boolean; likeCount: number } {
  for (const [id, like] of db.likes.entries()) {
    if (like.post_id === postId && like.user_id === userId) {
      db.likes.delete(id);
      return { success: true, likeCount: getLikeCount(postId) };
    }
  }
  return { success: false, likeCount: getLikeCount(postId) };
}

export function getLikeCount(postId: string): number {
  let count = 0;
  for (const like of db.likes.values()) {
    if (like.post_id === postId) count++;
  }
  return count;
}

export function isPostLikedByUser(postId: string, userId: string): boolean {
  for (const like of db.likes.values()) {
    if (like.post_id === postId && like.user_id === userId) {
      return true;
    }
  }
  return false;
}

export function getUserLikedPostIds(userId: string): Set<string> {
  const likedIds = new Set<string>();
  for (const like of db.likes.values()) {
    if (like.user_id === userId) {
      likedIds.add(like.post_id);
    }
  }
  return likedIds;
}

// 获取评论数
export function getCommentCount(postId: string): number {
  let count = 0;
  for (const comment of db.comments.values()) {
    if (comment.post_id === postId) count++;
  }
  return count;
}

export default db;
