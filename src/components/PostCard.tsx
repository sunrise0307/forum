import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores';
import type { Post } from '../types';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
}

export default function PostCard({ post, onLike }: PostCardProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        {/* 点赞区域 */}
        <div className="flex flex-col items-center gap-1">
          <button
            onClick={() => onLike?.(post.id)}
            disabled={!isAuthenticated}
            className={`p-2 rounded-full transition-colors ${
              post.is_liked
                ? 'bg-red-100 text-red-500'
                : 'bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-500'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <svg className="w-5 h-5" fill={post.is_liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <span className="text-sm font-medium text-gray-600">{post.like_count}</span>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 min-w-0">
          {/* 标题 */}
          <Link to={`/post/${post.id}`} className="block">
            <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
              {post.title}
            </h3>
          </Link>

          {/* 内容摘要 */}
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">
            {post.content}
          </p>

          {/* 元信息 */}
          <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
            {/* 作者 */}
            <Link 
              to={`/profile/${post.author_id}`}
              className="flex items-center gap-2 hover:text-blue-600 transition-colors"
            >
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-medium">
                {post.author_username?.charAt(0).toUpperCase()}
              </div>
              <span>{post.author_username}</span>
            </Link>

            {/* 发布时间 */}
            <span>{formatDate(post.created_at)}</span>

            {/* 评论数 */}
            <Link 
              to={`/post/${post.id}`}
              className="flex items-center gap-1 hover:text-blue-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>{post.comment_count}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
