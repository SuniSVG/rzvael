// Truy vấn dữ liệu công khai cho các trang SEO (chạy trên server, không cần đăng nhập).
import { publicClient } from '@/lib/supabase/public';

export const PUBLIC_LEAD_COLS = 'id, short_key, company, emails, phone, website, address, category, rating, link, source, first_seen, created_at, updated_at';
const NEWEST = { ascending: false, nullsFirst: false };

export async function getLeadByKey(key) {
  const sb = publicClient();
  if (!sb || !key) return null;
  const { data, error } = await sb.from('leads').select(PUBLIC_LEAD_COLS).eq('short_key', key).maybeSingle();
  return error ? null : data;
}

export async function getLatestLeads(n = 24) {
  const sb = publicClient();
  if (!sb) return [];
  const { data, error } = await sb.from('leads').select(PUBLIC_LEAD_COLS).not('short_key', 'is', null)
    .order('updated_at', NEWEST).limit(n);
  return error ? [] : data || [];
}

export async function getRelatedLeads(category, excludeId, n = 6) {
  const sb = publicClient();
  if (!sb || !category) return [];
  const { data, error } = await sb.from('leads').select(PUBLIC_LEAD_COLS).eq('category', category)
    .neq('id', excludeId).order('updated_at', NEWEST).limit(n);
  return error ? [] : data || [];
}

// Số liệu và danh sách của một tỉnh / thành, khớp với bộ lọc tỉnh trong danh bạ.
export async function getProvinceStats(p) {
  const sb = publicClient();
  if (!sb) return null;
  const pat = `*${p.q}*`;
  const count = () => sb.from('leads').select('id', { count: 'exact', head: true }).ilike('address', pat);
  try {
    const [total, withEmail, withPhone, latest, cats] = await Promise.all([
      count(),
      count().neq('emails', '{}'),
      count().not('phone', 'is', null).neq('phone', ''),
      sb.from('leads').select(PUBLIC_LEAD_COLS).ilike('address', pat).order('updated_at', NEWEST).limit(24),
      sb.from('leads').select('category').ilike('address', pat).not('category', 'is', null).neq('category', '').limit(3000),
    ]);
    if (total.error) return null;
    const freq = new Map();
    for (const r of cats.data || []) freq.set(r.category, (freq.get(r.category) || 0) + 1);
    const categories = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, count]) => ({ label, count }));
    return {
      total: total.count || 0,
      withEmail: withEmail.count || 0,
      withPhone: withPhone.count || 0,
      latest: latest.data || [],
      categories,
    };
  } catch {
    return null;
  }
}

export async function getSitemapLeads(limit = 5000) {
  const sb = publicClient();
  if (!sb) return [];
  const { data, error } = await sb.from('leads').select('company, short_key, updated_at')
    .not('short_key', 'is', null).order('updated_at', NEWEST).limit(limit);
  return error ? [] : data || [];
}
