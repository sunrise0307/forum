// 用户类型
export interface User {
  id: string;
  username: string;
  email?: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  updated_at?: string;
}

// 帖子类型
export interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at?: string;
  author_id: string;
  author_username: string;
  author_avatar?: string;
  like_count: number;
  comment_count: number;
  is_liked: boolean;
}

// 评论类型
export interface Comment {
  id: string;
  content: string;
  created_at: string;
  updated_at?: string;
  post_id?: string;
  author_id: string;
  author_username: string;
  author_avatar?: string;
}

// 分页类型
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// API响应类型
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// 登录/注册请求
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

// 创建帖子请求
export interface CreatePostRequest {
  title: string;
  content: string;
}

// 创建评论请求
export interface CreateCommentRequest {
  post_id: string;
  content: string;
}
