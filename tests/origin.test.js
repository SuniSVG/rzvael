import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicOrigin } from '../lib/http/origin.js';

const req = (url, headers) => ({ url, headers: new Headers(headers) });

test('dùng x-forwarded-host và x-forwarded-proto sau proxy', () => {
  const r = req('http://internal:8888/auth/callback', { 'x-forwarded-host': 'rzvael.vn', 'x-forwarded-proto': 'https' });
  assert.equal(publicOrigin(r), 'https://rzvael.vn');
});

test('chỉ lấy host đầu tiên khi có nhiều giá trị', () => {
  const r = req('http://internal/', { 'x-forwarded-host': 'a.example.com, b.example.com', 'x-forwarded-proto': 'https, http' });
  assert.equal(publicOrigin(r), 'https://a.example.com');
});

test('localhost thì dùng origin của URL yêu cầu', () => {
  const r = req('http://localhost:3000/auth/callback', { host: 'localhost:3000' });
  assert.equal(publicOrigin(r), 'http://localhost:3000');
});

test('mặc định https khi thiếu x-forwarded-proto', () => {
  const r = req('http://internal/', { host: 'rzvael.vn' });
  assert.equal(publicOrigin(r), 'https://rzvael.vn');
});
