import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { dateVi } from '@/lib/format';
import { setRole } from './actions';

export default async function AdminUsersPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: me } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (me?.role !== 'admin') redirect('/doanh-nghiep');

  const { data: people } = await sb.from('profiles')
    .select('id, email, full_name, company, role, created_at').order('created_at', { ascending: false });

  return (
    <section>
      <h1>Quản lý tài khoản</h1>
      <div className="card">
        <table>
          <thead><tr><th>Họ tên</th><th>Email</th><th>Công ty</th><th>Vai trò</th><th>Đăng ký</th><th></th></tr></thead>
          <tbody>
            {(people || []).map(p => (
              <tr key={p.id}>
                <td>{p.full_name || '—'}</td>
                <td>{p.email}</td>
                <td>{p.company || '—'}</td>
                <td>{p.role === 'admin' ? 'Quản trị' : 'Thành viên'}</td>
                <td>{dateVi(p.created_at)}</td>
                <td>
                  {p.id !== user.id && (
                    <form action={setRole}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="role" value={p.role === 'admin' ? 'member' : 'admin'} />
                      <button className="sm">{p.role === 'admin' ? 'Bỏ quyền quản trị' : 'Cấp quyền quản trị'}</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
