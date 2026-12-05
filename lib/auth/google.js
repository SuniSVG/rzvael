'use client';

import { createClient } from '@/lib/supabase/browser';
import { NEXT_COOKIE, safeNext } from './next';

// Bắt đầu đăng nhập bằng Google (Supabase OAuth, PKCE). Trả về lỗi nếu không chuyển hướng được, null nếu thành công.
// redirectTo KHÔNG có query string: Supabase so khớp chính xác với danh sách Redirect URLs.
// Đường dẫn quay lại được lưu trong cookie ngắn hạn để callback đọc.
export async function signInWithGoogle(nextPath) {
  const next = safeNext(nextPath, '/app');
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${NEXT_COOKIE}=${encodeURIComponent(next)}; path=/; max-age=600; SameSite=Lax${secure}`;
  const sb = createClient();
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: { prompt: 'select_account' },
    },
  });
  return error || null;
}
