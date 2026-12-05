// Dịch thông báo lỗi của Supabase Auth sang tiếng Việt.
export function authError(msg = '') {
  const m = msg.toLowerCase();
  if (m.includes('invalid login')) return 'Email hoặc mật khẩu không đúng.';
  if (m.includes('email not confirmed')) return 'Email chưa được xác nhận. Hãy kiểm tra hộp thư.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Email này đã có tài khoản.';
  if (m.includes('at least 6') || m.includes('least 6')) return 'Mật khẩu cần ít nhất 6 ký tự.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Thao tác quá nhiều lần. Vui lòng đợi một lát.';
  if (m.includes('expired') || m.includes('invalid')) return 'Liên kết đã hết hạn hoặc không hợp lệ.';
  return msg || 'Có lỗi xảy ra. Vui lòng thử lại.';
}
