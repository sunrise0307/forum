import { query } from './db-postgres';

// 初始化数据库表结构
export async function initializeDatabase() {
  console.log('🔧 初始化数据库表结构...');

  try {
    // 创建 users 表
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_id(),
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        avatar_url TEXT,
        bio TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      )
    `);
    console.log('✅ users 表创建成功');

    // 创建 posts 表
    await query(`
      CREATE TABLE IF NOT EXISTS posts (
        id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_id(),
        user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      )
    `);
    console.log('✅ posts 表创建成功');

    // 创建 comments 表
    await query(`
      CREATE TABLE IF NOT EXISTS comments (
        id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_id(),
        post_id VARCHAR(255) NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      )
    `);
    console.log('✅ comments 表创建成功');

    // 创建 likes 表
    await query(`
      CREATE TABLE IF NOT EXISTS likes (
        id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_id(),
        post_id VARCHAR(255) NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        UNIQUE(post_id, user_id)
      )
    `);
    console.log('✅ likes 表创建成功');

    // 创建索引
    await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_likes_post_id ON likes(post_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id)`);
    console.log('✅ 索引创建成功');

    console.log('🎉 数据库初始化完成！');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  }
}

// 生成随机ID的函数
async function createGenRandomIdFunction() {
  try {
    await createGenRandomIdFunction();
    await query(`
      CREATE OR REPLACE FUNCTION gen_random_id()
      RETURNS VARCHAR(255) AS $$
      BEGIN
        RETURN substr(md5(random()::text || clock_timestamp()::text), 1, 24);
      END;
      $$ LANGUAGE plpgsql
    `);
    console.log('✅ gen_random_id 函数创建成功');
  } catch (error) {
    console.error('gen_random_id 函数创建失败:', error);
  }
}

export default { initializeDatabase };
