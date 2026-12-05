import { matchProvince } from '@/lib/provinces';

const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);

// Tính toàn bộ số liệu cho dashboard từ danh sách doanh nghiệp và lần nhập gần đây.
// Hàm thuần (không gọi mạng), nên kiểm thử và tái sử dụng được.
export function buildDashboard(leads, imports, now = new Date()) {
  const total = leads.length;
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  let withEmail = 0;
  let withPhone = 0;
  let withWeb = 0;
  let withAddr = 0;
  let complete = 0;
  let newWeek = 0;
  let unknownProv = 0;
  const cats = new Map();
  const provs = new Map();

  for (const l of leads) {
    const hasEmail = Array.isArray(l.emails) && l.emails.length > 0;
    const hasPhone = !!(l.phone && String(l.phone).trim());
    if (hasEmail) withEmail += 1;
    if (hasPhone) withPhone += 1;
    if (l.website) withWeb += 1;
    if (l.address) withAddr += 1;
    if (hasEmail && hasPhone) complete += 1;

    const seen = l.first_seen || l.created_at;
    if (seen && new Date(seen).getTime() >= weekAgo) newWeek += 1;

    const cat = (l.category || '').trim() || 'Chưa phân loại';
    cats.set(cat, (cats.get(cat) || 0) + 1);

    const p = matchProvince(l.address);
    if (p) provs.set(p.name, (provs.get(p.name) || 0) + 1);
    else unknownProv += 1;
  }

  const top = (map, limit) => [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => ({ label, count, pct: pct(count, total) }));

  return {
    total,
    newWeek,
    withEmail,
    withPhone,
    coverage: {
      email: pct(withEmail, total),
      phone: pct(withPhone, total),
      website: pct(withWeb, total),
      address: pct(withAddr, total),
      complete: pct(complete, total),
    },
    topCategories: top(cats, 8),
    topProvinces: top(provs, 8),
    mappedProvinces: provs.size,
    unknownProv,
    imports,
    lastImport: imports[0] || null,
  };
}
