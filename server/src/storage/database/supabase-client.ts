import { createClient, SupabaseClient } from '@supabase/supabase-js';

// 从环境变量获取Supabase连接信息
const supabaseUrl = process.env.COZE_SUPABASE_URL || 'https://integration.coze.cn';
const supabaseAnonKey = process.env.COZE_SUPABASE_ANON_KEY || '';

// 创建Supabase客户端
let supabase: SupabaseClient | null = null;

export function getSupabaseClient(token?: string): SupabaseClient {
  if (!supabase) {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    });
  }
  return supabase;
}

export default getSupabaseClient;
