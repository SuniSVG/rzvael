import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPublicEnv, isSecretKey } from '../lib/env-check.mjs';

const good = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://abcd1234.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_example_key_1234567890',
};

test('cấu hình đúng không có cảnh báo', () => {
  assert.deepEqual(checkPublicEnv(good), { ok: true, problems: [] });
});

test('thiếu biến thì báo rõ tên biến', () => {
  const r = checkPublicEnv({});
  assert.equal(r.ok, false);
  assert.ok(r.problems.some(p => p.includes('NEXT_PUBLIC_SUPABASE_URL')));
  assert.ok(r.problems.some(p => p.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')));
});

test('URL Supabase sai dạng bị báo', () => {
  const r = checkPublicEnv({ ...good, NEXT_PUBLIC_SUPABASE_URL: 'https://example.com' });
  assert.ok(r.problems.some(p => p.includes('supabase.co')));
});

test('khóa bí mật bị đưa vào biến công khai thì báo nguy hiểm', () => {
  const r = checkPublicEnv({ ...good, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'sb_secret_abcdefghijklmnop' });
  assert.ok(r.problems.some(p => p.includes('service_role')));
  assert.equal(isSecretKey('sb_publishable_abc'), false);
});

test('JWT service_role bị nhận diện là khóa bí mật', () => {
  const payload = Buffer.from(JSON.stringify({ role: 'service_role' })).toString('base64url');
  assert.equal(isSecretKey(`eyJhbGciOiJIUzI1NiJ9.${payload}.sig`), true);
  const anon = Buffer.from(JSON.stringify({ role: 'anon' })).toString('base64url');
  assert.equal(isSecretKey(`eyJhbGciOiJIUzI1NiJ9.${anon}.sig`), false);
});

test('NEXT_PUBLIC_SITE_URL không có giao thức bị báo', () => {
  const r = checkPublicEnv({ ...good, NEXT_PUBLIC_SITE_URL: 'rzvael.vn' });
  assert.ok(r.problems.some(p => p.includes('NEXT_PUBLIC_SITE_URL')));
});
