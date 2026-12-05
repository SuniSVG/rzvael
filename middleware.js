import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_READY, SUPABASE_URL, SUPABASE_KEY } from '@/lib/supabase/config';

// Làm mới phiên đăng nhập mỗi request.
// Trang dữ liệu công khai (/doanh-nghiep, /tinh-thanh, /changelog) mở cho mọi người.
// Khu vực tài khoản (/app/*) bắt buộc đăng nhập.
export async function middleware(request) {
  let response = NextResponse.next({ request });
  // Chưa cấu hình Supabase: không chặn gì, để trang vẫn hiện thông báo thay vì lỗi 500.
  if (!SUPABASE_READY) return response;

  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  if (path.startsWith('/app') && !user) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', path);
    return NextResponse.redirect(login);
  }
  if ((path === '/login' || path === '/signup') && user) {
    return NextResponse.redirect(new URL('/app', request.url));
  }
  return response;
}

export const config = {
  matcher: ['/app/:path*', '/login', '/signup'],
};
