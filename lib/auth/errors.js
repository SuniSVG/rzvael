// Phân loại lỗi đăng nhập để trang đăng nhập hiển thị đúng nguyên nhân.
// Không hiển thị chi tiết kỹ thuật cho người dùng; chi tiết chỉ ghi ra nhật ký máy chủ.

// Lỗi từ Supabase khi đổi code / token lấy phiên đăng nhập.
export function classifyAuthError(error) {
  const code = error?.code || '';
  const msg = String(error?.message || '');
  if (code === 'otp_expired' || code === 'flow_state_expired' || /expired/i.test(msg)) return 'link_expired';
  // Liên kết được mở ở trình duyệt khác với lúc yêu cầu (thiếu PKCE verifier)
  if (
    code === 'pkce_code_verifier_not_found' || code === 'flow_state_not_found' ||
    code === 'bad_code_verifier' || /code verifier|flow state/i.test(msg)
  ) return 'other_browser';
  return 'invalid_link';
}

// Lỗi do nhà cung cấp (Google) trả về qua ?error=... khi người dùng hủy hoặc bị từ chối.
export function providerErrorReason(error) {
  return error === 'access_denied' ? 'google_cancelled' : 'google_failed';
}

export const REASON_MESSAGES = {
  link: 'Liên kết không hợp lệ hoặc đã hết hạn.',
  link_expired: 'Liên kết đã hết hạn hoặc đã được dùng. Hãy thử lại.',
  other_browser: 'Hãy mở liên kết trong đúng trình duyệt bạn đã dùng để yêu cầu.',
  invalid_link: 'Liên kết không hợp lệ. Hãy thử lại.',
  google_cancelled: 'Bạn đã hủy đăng nhập bằng Google.',
  google_failed: 'Không đăng nhập được bằng Google. Vui lòng thử lại.',
};

export function reasonMessage(reason) {
  return REASON_MESSAGES[reason] || '';
}
