'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// Đổi vai trò qua hàm set_user_role trong Postgres, hàm này tự kiểm tra quyền admin.
export async function setRole(formData) {
  const id = String(formData.get('id') || '');
  const role = String(formData.get('role') || '');
  if (!id || !['member', 'admin'].includes(role)) return;
  const sb = await createClient();
  const { error } = await sb.rpc('set_user_role', { target: id, new_role: role });
  if (error) throw new Error(error.message);
  revalidatePath('/app/admin/users');
}
