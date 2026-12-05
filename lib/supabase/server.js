import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// Dùng ở server component, route handler và server action.
export async function createClient() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return store.getAll();
        },
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) => store.set(name, value, options));
          } catch {
            // Gọi từ server component: bỏ qua, middleware sẽ làm mới phiên.
          }
        },
      },
    },
  );
}
