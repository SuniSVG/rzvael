import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Nhận link từ email (xác nhận đăng ký, đặt lại mật khẩu) và đổi code lấy phiên đăng nhập.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/app';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/app';

  if (code) {
    const sb = await createClient();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, origin));
  }
  return NextResponse.redirect(new URL('/login?error=link', origin));
}
