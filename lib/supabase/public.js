import { createClient } from '@supabase/supabase-js';
import { SUPABASE_READY, SUPABASE_URL, SUPABASE_KEY } from './config';

// Client ẩn danh cho trang công khai có thể cache (không đọc cookie).
// Trả về null nếu chưa cấu hình, để trang vẫn render với dữ liệu minh họa.
export function publicClient() {
  if (!SUPABASE_READY) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
