// Kiểm tra cấu hình Supabase. Khi chưa điền .env.local, web vẫn render (không trắng trang), chỉ hiện thông báo.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const SUPABASE_READY = /^https?:\/\//.test(SUPABASE_URL) && SUPABASE_KEY.length > 20;
export const NOT_CONFIGURED_MESSAGE = 'Chưa cấu hình Supabase. Điền NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY trong .env.local.';
