import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authApi, postsApi, likesApi } from '../api';
import { useAuthStore } from '../stores';
import PostCard from '../components/PostCard';
import type { User, Post } from '../types';

export default function Profile() {
  const { userId } = useParams<{ userId?: string }>();
  const currentUser = useAuthStore((state) => state.user);
  const isOwnProfile = !userId || userId === currentUser?.id;
  const [user, setUser] = useState<User | null>(isOwnProfile ? currentUser : null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [editUsername, setEditUsername] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (isOwnProfile && currentUser) {
          setUser(currentUser);
          setEditBio(currentUser.bio || '');
          setEditUsername(currentUser.username);
        } else if (userId) {
          const userData = await authApi.getUser(userId);
          setUser(userData.user);
        }

        const targetUserId = isOwnProfile ? currentUser?.id : userId;
        if (targetUserId) {
          const postsData = await postsApi.getUserPosts(targetUserId);
          setPosts(postsData.posts);
        }
      } catch (err) {
        console.error('获取用户信息失败:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId, isOwnProfile, currentUser]);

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

  const handleSaveProfile = async () => {
    try {
      const data = await authApi.updateProfile({
        username: editUsername,
        bio: editBio,
      });
      setUser(data.user);
      setEditing(false);
    } catch (err) {
      console.error('更新个人资料失败:', err);
      alert('更新失败，请稍后重试');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">用户不存在</p>
        <Link to="/" className="text-blue-600 hover:text-blue-700">
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 用户信息卡片 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start gap-6">
          {/* 头像 */}
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-3xl font-bold">
            {user.username?.charAt(0).toUpperCase()}
          </div>

          {/* 信息 */}
          <div className="flex-1">
            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">个人简介</label>
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="介绍一下自己..."
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveProfile}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    保存
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
                    <p className="text-gray-500 mt-1">
                      注册于 {new Date(user.created_at).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  {isOwnProfile && (
                    <button
                      onClick={() => setEditing(true)}
                      className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      编辑资料
                    </button>
                  )}
                </div>
                {user.bio && (
                  <p className="mt-4 text-gray-700">{user.bio}</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* 帖子列表 */}
      <div>
        <h2 className="text-lg font-semibold mb-4">
          {isOwnProfile ? '我的帖子' : `${user.username} 的帖子`} ({posts.length})
        </h2>
        
        {posts.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-gray-500">还没有帖子</p>
            {isOwnProfile && (
              <Link to="/create-post" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">
                发布第一个帖子
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onLike={handleLike} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
