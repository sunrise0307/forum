import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postsApi, commentsApi, likesApi, authApi } from '../api';
import { useAuthStore } from '../stores';
import type { Post, Comment } from '../types';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPost = async () => {
    if (!id) return;
    try {
      const data = await postsApi.getPost(id);
      setPost(data.post);
    } catch (err) {
      console.error('获取帖子详情失败:', err);
      setError('帖子不存在或已被删除');
    }
  };

  const fetchComments = async () => {
    if (!id) return;
    try {
      const data = await commentsApi.getComments(id);
      setComments(data.comments);
    } catch (err) {
      console.error('获取评论列表失败:', err);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchPost(), fetchComments()]);
      setLoading(false);
    };
    load();
  }, [id]);

  const handleLike = async () => {
    if (!post || !isAuthenticated) return;

    try {
      if (post.is_liked) {
        await likesApi.unlikePost(post.id);
        setPost({ ...post, is_liked: false, like_count: post.like_count - 1 });
      } else {
        await likesApi.likePost(post.id);
        setPost({ ...post, is_liked: true, like_count: post.like_count + 1 });
      }
    } catch (err) {
      console.error('点赞操作失败:', err);
    }
  };

  const handleDeletePost = async () => {
    if (!post || !window.confirm('确定要删除这个帖子吗？')) return;

    try {
      await postsApi.deletePost(post.id);
      navigate('/');
    } catch (err) {
      console.error('删除帖子失败:', err);
      alert('删除失败，请稍后重试');
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !id) return;

    setSubmitting(true);
    try {
      const data = await commentsApi.createComment({ post_id: id, content: newComment });
      setComments([...comments, data.comment]);
      setNewComment('');
      if (post) {
        setPost({ ...post, comment_count: post.comment_count + 1 });
      }
    } catch (err) {
      console.error('发表评论失败:', err);
      alert('发表评论失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('确定要删除这条评论吗？')) return;

    try {
      await commentsApi.deleteComment(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
      if (post) {
        setPost({ ...post, comment_count: post.comment_count - 1 });
      }
    } catch (err) {
      console.error('删除评论失败:', err);
      alert('删除失败，请稍后重试');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 mb-4">{error || '帖子不存在'}</p>
        <Link to="/" className="text-blue-600 hover:text-blue-700">
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 帖子内容 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>
          {user?.id === post.author_id && (
            <div className="flex gap-2">
              <button
                onClick={handleDeletePost}
                className="text-red-600 hover:text-red-700 text-sm"
              >
                删除
              </button>
            </div>
          )}
        </div>

        {/* 作者信息 */}
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200">
          <Link to={`/profile/${post.author_id}`} className="flex items-center gap-3 hover:text-blue-600">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
              {post.author_username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{post.author_username}</p>
              <p className="text-sm text-gray-500">{formatDate(post.created_at)}</p>
            </div>
          </Link>
        </div>

        {/* 内容 */}
        <div className="prose max-w-none">
          <p className="whitespace-pre-wrap">{post.content}</p>
        </div>

        {/* 操作栏 */}
        <div className="flex items-center gap-4 mt-6 pt-4 border-t border-gray-200">
          <button
            onClick={handleLike}
            disabled={!isAuthenticated}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
              post.is_liked
                ? 'bg-red-100 text-red-500'
                : 'bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-500'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <svg className="w-5 h-5" fill={post.is_liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span>{post.like_count} 赞</span>
          </button>

          <div className="flex items-center gap-2 text-gray-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span>{post.comment_count} 评论</span>
          </div>
        </div>
      </div>

      {/* 评论区域 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">评论 ({comments.length})</h2>

        {/* 发表评论 */}
        {isAuthenticated ? (
          <form onSubmit={handleSubmitComment} className="mb-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="写下你的评论..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? '发表中...' : '发表评论'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-6 p-4 bg-gray-50 rounded-md text-center">
            <Link to="/login" className="text-blue-600 hover:text-blue-700">
              登录
            </Link>
            {' '}后发表评论
          </div>
        )}

        {/* 评论列表 */}
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border-b border-gray-100 pb-4 last:border-0">
              <div className="flex justify-between items-start">
                <Link to={`/profile/${comment.author_id}`} className="flex items-center gap-2 hover:text-blue-600">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 text-sm font-medium">
                    {comment.author_username?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{comment.author_username}</p>
                    <p className="text-xs text-gray-500">{formatDate(comment.created_at)}</p>
                  </div>
                </Link>
                {user?.id === comment.author_id && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    删除
                  </button>
                )}
              </div>
              <p className="mt-2 text-gray-700">{comment.content}</p>
            </div>
          ))}

          {comments.length === 0 && (
            <p className="text-center text-gray-500 py-8">暂无评论，快来抢沙发吧！</p>
          )}
        </div>
      </div>
    </div>
  );
}
