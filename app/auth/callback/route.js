import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { publicOrigin } from '@/lib/http/origin';
import { NEXT_COOKIE, safeNext } from '@/lib/auth/next';
import { classifyAuthError, providerErrorReason } from '@/lib/auth/errors';

// Điểm nhận chung cho: link xác nhận email, đặt lại mật khẩu, và đăng nhập Google (OAuth).
// Mọi lỗi đều quay về /login?error=<lý do> để trang đăng nhập hiển thị đúng nguyên nhân.

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) {
      try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return null; }
    }
  }
  return null;
}

export async function GET(request) {
  const url = new URL(request.url);
  const origin = publicOrigin(request);
  const params = url.searchParams;
  const next = safeNext(params.get('next') || readCookie(request, NEXT_COOKIE), '/app');

  const fail = reason => {
    const res = NextResponse.redirect(new URL(`/login?error=${reason}`, origin));
    res.cookies.set(NEXT_COOKIE, '', { path: '/', maxAge: 0 });
    return res;
  };

  // Nhà cung cấp trả lỗi (ví dụ người dùng bấm Hủy ở màn hình Google)
  if (params.get('error')) {
    console.warn('[auth/callback] nhà cung cấp trả lỗi:', params.get('error'));
    return fail(providerErrorReason(params.get('error')));
  }

  const code = params.get('code');
  if (!code) return fail('invalid_link');

  const sb = await createClient();
  const { error } = await sb.auth.exchangeCodeForSession(code);
  if (error) {
    // Đã có phiên hợp lệ sẵn (link mở lần hai, hoặc trình quét email đã dùng link trước): coi như thành công
    const { data: current } = await sb.auth.getUser();
    if (current?.user) {
      const res = NextResponse.redirect(new URL(next, origin));
      res.cookies.set(NEXT_COOKIE, '', { path: '/', maxAge: 0 });
      return res;
    }
    const reason = classifyAuthError(error);
    console.error('[auth/callback] lỗi xác thực:', reason, error.code || '', error.message);
    return fail(reason);
  }

  const res = NextResponse.redirect(new URL(next, origin));
  res.cookies.set(NEXT_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
