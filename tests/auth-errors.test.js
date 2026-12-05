import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyAuthError, providerErrorReason, reasonMessage, REASON_MESSAGES } from '../lib/auth/errors.js';
import { authError } from '../lib/messages.js';

test('link hết hạn được phân loại đúng', () => {
  assert.equal(classifyAuthError({ code: 'otp_expired', message: 'x' }), 'link_expired');
  assert.equal(classifyAuthError({ code: 'flow_state_expired', message: 'x' }), 'link_expired');
  assert.equal(classifyAuthError({ message: 'Token has expired' }), 'link_expired');
});

test('mở link ở trình duyệt khác (thiếu PKCE verifier) được phân loại đúng', () => {
  assert.equal(classifyAuthError({ code: 'pkce_code_verifier_not_found', message: 'x' }), 'other_browser');
  assert.equal(classifyAuthError({ message: 'invalid code verifier' }), 'other_browser');
});

test('lỗi còn lại là link không hợp lệ', () => {
  assert.equal(classifyAuthError({ message: 'something else' }), 'invalid_link');
  assert.equal(classifyAuthError(undefined), 'invalid_link');
});

test('Google trả access_denied thì là người dùng hủy, lỗi khác là lỗi kỹ thuật', () => {
  assert.equal(providerErrorReason('access_denied'), 'google_cancelled');
  assert.equal(providerErrorReason('server_error'), 'google_failed');
});

test('mọi lý do đều có thông điệp tiếng Việt, lý do lạ thì không hiện gì', () => {
  for (const reason of Object.keys(REASON_MESSAGES)) {
    assert.ok(reasonMessage(reason).length > 10, reason);
  }
  assert.equal(reasonMessage('không_có'), '');
  assert.equal(reasonMessage(null), '');
});

test('authError giữ các thông điệp tiếng Việt cũ', () => {
  assert.equal(authError('Invalid login credentials'), 'Email hoặc mật khẩu không đúng.');
  assert.equal(authError('User already registered'), 'Email này đã có tài khoản.');
});
