import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeNext } from '../lib/auth/next.js';

test('safeNext giữ đường dẫn nội bộ hợp lệ', () => {
  assert.equal(safeNext('/app/cao'), '/app/cao');
  assert.equal(safeNext('/doanh-nghiep'), '/doanh-nghiep');
});

test('safeNext bỏ query và hash', () => {
  assert.equal(safeNext('/app/vi?tab=ledger#top'), '/app/vi');
});

test('safeNext chặn chuyển hướng ra ngoài và các dạng lách', () => {
  for (const bad of ['https://evil.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)', '', null, undefined, 42]) {
    assert.equal(safeNext(bad), '/app', `phải chặn: ${String(bad)}`);
  }
});

test('safeNext chặn ký tự điều khiển (chống tách header)', () => {
  assert.equal(safeNext('/app\r\nSet-Cookie: x=1'), '/app');
  assert.equal(safeNext('/app\u0000'), '/app');
});

test('safeNext không quay về trang xác thực (chống vòng lặp)', () => {
  for (const p of ['/auth/callback', '/auth/confirm?code=1', '/login', '/login?next=/x', '/signup']) {
    assert.equal(safeNext(p), '/app', `phải chặn: ${p}`);
  }
});

test('safeNext dùng fallback tùy chọn', () => {
  assert.equal(safeNext(null, '/doanh-nghiep'), '/doanh-nghiep');
});
