// Địa chỉ công khai mà người dùng đang mở (ví dụ https://rzvael.vn).
// Sau proxy của Netlify, req.url có thể là địa chỉ nội bộ, nên ưu tiên header x-forwarded-*.
export function publicOrigin(req) {
  const h = req.headers;
  const get = name => (typeof h.get === 'function' ? h.get(name) : h[name]);
  const forwardedHost = String(get('x-forwarded-host') || '').split(',')[0].trim();
  const host = forwardedHost || String(get('host') || '').split(',')[0].trim();
  const proto = String(get('x-forwarded-proto') || '').split(',')[0].trim() || 'https';
  if (host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
    return `${proto}://${host}`;
  }
  return new URL(req.url).origin;
}
