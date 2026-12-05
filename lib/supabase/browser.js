import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_READY, SUPABASE_URL, SUPABASE_KEY, NOT_CONFIGURED_MESSAGE } from './config';

// Khi thiếu cấu hình, trả về một client giả: mọi truy vấn đều trả lỗi rõ ràng thay vì làm sập cả trang.
const fail = () => ({ data: null, count: null, error: { message: NOT_CONFIGURED_MESSAGE } });
function chain() {
  const p = Promise.resolve(fail());
  const h = { then: p.then.bind(p), catch: p.catch.bind(p), finally: p.finally.bind(p) };
  ['select', 'eq', 'neq', 'or', 'not', 'is', 'in', 'ilike', 'gte', 'lte', 'order', 'range', 'limit',
    'single', 'maybeSingle', 'insert', 'update', 'upsert', 'delete', 'rpc'].forEach(m => { h[m] = () => h; });
  return h;
}
const stub = {
  from: () => chain(),
  rpc: () => chain(),
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signInWithPassword: async () => fail(), signUp: async () => fail(),
    signInWithOAuth: async () => fail(),
    resetPasswordForEmail: async () => fail(), updateUser: async () => fail(),
    signOut: async () => ({ error: null }), exchangeCodeForSession: async () => fail(),
  },
};

// Dùng ở các component client ('use client').
let instance;
export function createClient() {
  if (!SUPABASE_READY) return stub;
  if (!instance) instance = createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
  return instance;
}
