import axios from 'axios';

// Supabase REST API 配置
const SUPABASE_URL = process.env.COZE_SUPABASE_URL || 'https://integration.coze.cn';
const SUPABASE_ANON_KEY = process.env.COZE_SUPABASE_ANON_KEY || '';

// 创建数据库客户端
class DatabaseClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  async query(sql: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number }> {
    // 使用Supabase的REST API执行SQL
    // 注意：这里使用PostgREST的rpc函数来执行SQL
    try {
      const response = await axios.post(
        `${SUPABASE_URL}/rest/v1/rpc/exec_sql`,
        { query: sql, params: params || [] },
        {
          headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${this.token || SUPABASE_ANON_KEY}`,
          },
        }
      );
      return { rows: response.data, rowCount: response.data.length };
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }
}

export const db = new DatabaseClient();
export default db;
