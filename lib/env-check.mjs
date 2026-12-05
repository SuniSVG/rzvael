// Kiểm tra biến môi trường công khai. Không làm hỏng build: rzvael vẫn render khi chưa có Supabase,
// nên đây chỉ là cảnh báo rõ ràng trong nhật ký build và khi khởi động.
export function checkPublicEnv(env = {}) {
  const problems = [];
  const url = String(env.NEXT_PUBLIC_SUPABASE_URL || '');
  const key = String(env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '');
  if (!url) problems.push('NEXT_PUBLIC_SUPABASE_URL chưa được đặt');
  else if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) {
    problems.push('NEXT_PUBLIC_SUPABASE_URL không đúng dạng https://<project>.supabase.co');
  }
  if (!key) problems.push('NEXT_PUBLIC_SUPABASE_ANON_KEY chưa được đặt');
  else if (isSecretKey(key)) {
    problems.push('NEXT_PUBLIC_SUPABASE_ANON_KEY đang là service_role key. Tuyệt đối không đưa khóa này ra trình duyệt.');
  }
  const site = String(env.NEXT_PUBLIC_SITE_URL || '');
  if (site && !/^https?:\/\//.test(site)) problems.push('NEXT_PUBLIC_SITE_URL phải bắt đầu bằng http:// hoặc https://');
  return { ok: problems.length === 0, problems };
}

// Khóa bí mật: dạng mới sb_secret_..., hoặc JWT service_role cũ.
export function isSecretKey(key) {
  if (String(key).startsWith('sb_secret_')) return true;
  return String(key).split('.').length === 3 && /"role":"service_role"/.test(safeDecode(key));
}

function safeDecode(jwt) {
  try {
    const part = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return Buffer.from(part, 'base64').toString('utf8');
  } catch { return ''; }
}
