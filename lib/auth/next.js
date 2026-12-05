// Đường dẫn quay lại sau khi đăng nhập. Chỉ nhận đường dẫn nội bộ, bỏ query và hash,
// và không bao giờ quay về các trang đăng nhập / xác thực (tránh vòng lặp chuyển hướng).
export const NEXT_COOKIE = 'rz_next';

export function safeNext(raw, fallback = '/app') {
  if (!raw || typeof raw !== 'string') return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return fallback;
  const path = raw.split(/[?#]/)[0] || '/';
  if (path.startsWith('/auth/') || path === '/login' || path === '/signup') return fallback;
  return path;
}
