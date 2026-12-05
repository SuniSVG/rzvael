/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production';
const supabaseOrigin = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin; } catch { return 'https://*.supabase.co'; }
})();

// Content-Security-Policy: chỉ cho phép tải tài nguyên từ chính site và Supabase.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigin} ${supabaseOrigin.replace(/^https/, 'wss')}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: '/app/leads', destination: '/doanh-nghiep', permanent: true },
      { source: '/app/imports', destination: '/changelog', permanent: true },
      { source: '/lich-su', destination: '/changelog', permanent: true },
      { source: '/ban-do', destination: '/doanh-nghiep', permanent: true },
      { source: '/thong-ke', destination: '/doanh-nghiep', permanent: true },
      { source: '/tuyen-dung', destination: '/', permanent: true },
      { source: '/app/tuyen-dung', destination: '/app', permanent: true },
    ];
  },
};
export default nextConfig;
