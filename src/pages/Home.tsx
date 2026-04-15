import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PostCard from '../components/PostCard';
import { postsApi, likesApi } from '../api';
import type { Post } from '../types';

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async (pageNum: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await postsApi.getPosts(pageNum, 20);
      setPosts(data.posts);
      setTotalPages(data.pagination.totalPages);
      setPage(pageNum);
    } catch (err) {
      console.error('获取帖子列表失败:', err);
      setError('获取帖子列表失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(1);
  }, []);

  const handleLike = async (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    if (!post) return;

    try {
      if (post.is_liked) {
        await likesApi.unlikePost(postId);
        setPosts(posts.map((p) => 
          p.id === postId 
            ? { ...p, is_liked: false, like_count: p.like_count - 1 }
            : p
        ));
      } else {
        await likesApi.likePost(postId);
        setPosts(posts.map((p) => 
          p.id === postId 
            ? { ...p, is_liked: true, like_count: p.like_count + 1 }
            : p
        ));
      }
    } catch (err) {
      console.error('点赞操作失败:', err);
    }
  };

  if (loading && posts.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => fetchPosts(page)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* 页面标题 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">最新帖子</h1>
        <Link
          to="/create-post"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          发布帖子
        </Link>
      </div>

      {/* 帖子列表 */}
      {posts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">还没有帖子</p>
          <Link
            to="/create-post"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            第一个帖子
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onLike={handleLike} />
          ))}
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            onClick={() => fetchPosts(page - 1)}
            disabled={page <= 1}
            className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            上一页
          </button>
          <span className="px-4 py-2">
            第 {page} / {totalPages} 页
          </span>
          <button
            onClick={() => fetchPosts(page + 1)}
            disabled={page >= totalPages}
            className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
