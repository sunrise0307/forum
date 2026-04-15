import axios from 'axios';
import type { User, Post, Comment, Pagination, LoginRequest, RegisterRequest, CreatePostRequest, CreateCommentRequest } from '../types';

// 创建axios实例
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 用户相关API
export const authApi = {
  register: async (data: RegisterRequest) => {
    const response = await api.post<{ user: User; token: string; message: string }>('/auth/register', data);
    return response.data;
  },
  
  login: async (data: LoginRequest) => {
    const response = await api.post<{ user: User; token: string; message: string }>('/auth/login', data);
    return response.data;
  },
  
  getCurrentUser: async () => {
    const response = await api.get<{ user: User }>('/auth/me');
    return response.data;
  },
  
  getUser: async (id: string) => {
    const response = await api.get<{ user: User }>(`/users/${id}`);
    return response.data;
  },
  
  updateProfile: async (data: Partial<User>) => {
    const response = await api.put<{ user: User }>('/users/profile', data);
    return response.data;
  },
};

// 帖子相关API
export const postsApi = {
  getPosts: async (page = 1, limit = 20) => {
    const response = await api.get<{ posts: Post[]; pagination: Pagination }>('/posts', {
      params: { page, limit },
    });
    return response.data;
  },
  
  getPost: async (id: string) => {
    const response = await api.get<{ post: Post }>(`/posts/${id}`);
    return response.data;
  },
  
  createPost: async (data: CreatePostRequest) => {
    const response = await api.post<{ post: Post }>('/posts', data);
    return response.data;
  },
  
  updatePost: async (id: string, data: Partial<CreatePostRequest>) => {
    const response = await api.put<{ post: Post }>(`/posts/${id}`, data);
    return response.data;
  },
  
  deletePost: async (id: string) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },
  
  getUserPosts: async (userId: string, page = 1, limit = 20) => {
    const response = await api.get<{ posts: Post[]; pagination: Pagination }>(`/posts/user/${userId}`, {
      params: { page, limit },
    });
    return response.data;
  },
};

// 评论相关API
export const commentsApi = {
  getComments: async (postId: string, page = 1, limit = 50) => {
    const response = await api.get<{ comments: Comment[]; pagination: Pagination }>(`/comments/post/${postId}`, {
      params: { page, limit },
    });
    return response.data;
  },
  
  createComment: async (data: CreateCommentRequest) => {
    const response = await api.post<{ comment: Comment }>('/comments', data);
    return response.data;
  },
  
  updateComment: async (id: string, data: { content: string }) => {
    const response = await api.put<{ comment: Comment }>(`/comments/${id}`, data);
    return response.data;
  },
  
  deleteComment: async (id: string) => {
    const response = await api.delete(`/comments/${id}`);
    return response.data;
  },
};

// 点赞相关API
export const likesApi = {
  likePost: async (postId: string) => {
    const response = await api.post<{ like_count: number }>(`/likes/${postId}`);
    return response.data;
  },
  
  unlikePost: async (postId: string) => {
    const response = await api.delete<{ like_count: number }>(`/likes/${postId}`);
    return response.data;
  },
  
  getLikeStatus: async (postId: string) => {
    const response = await api.get<{ like_count: number; is_liked: boolean }>(`/likes/${postId}`);
    return response.data;
  },
};

export default api;
