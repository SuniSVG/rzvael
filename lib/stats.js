// Tính toàn bộ số liệu thống kê từ danh sách doanh nghiệp (chỉ cần address, category, emails, phone, website).
import { PROVINCES, matchProvince } from '@/lib/provinces';

const REGIONS = ['Bắc', 'Trung', 'Nam'];

// Từ chung chung, không mang nghĩa phân biệt ngành nghề: bỏ khỏi danh sách từ khóa.
const STOP = new Set([
  'và', 'của', 'các', 'cho', 'với', 'tại', 'khác', 'một', 'những', 'theo', 'trong', 'bằng', 'từ', 'the', 'and', 'of',
  'công', 'ty', 'tnhh', 'cổ', 'phần', 'cp', 'mtv', 'thành', 'viên', 'trách', 'nhiệm', 'hữu', 'hạn', 'doanh', 'nghiệp',
  'việt', 'nam', 'vn', 'dịch', 'vụ', 'co', 'ltd', 'jsc', 'chi', 'nhánh',
]);

function tokens(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(w => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w));
}

const pct = (part, whole) => (whole ? (part / whole) * 100 : 0);
const round1 = n => Math.round(n * 10) / 10;

export function computeStats(rows) {
  const total = rows.length;
  const provCount = Object.fromEntries(PROVINCES.map(p => [p.name, 0]));
  const provEmail = Object.fromEntries(PROVINCES.map(p => [p.name, 0]));
  const provPhone = Object.fromEntries(PROVINCES.map(p => [p.name, 0]));
  const provWeb = Object.fromEntries(PROVINCES.map(p => [p.name, 0]));
  const catCount = new Map();
  const kwCount = new Map();
  let withEmail = 0, withPhone = 0, withWeb = 0, unknown = 0;

  for (const r of rows) {
    const hasEmail = Array.isArray(r.emails) && r.emails.length > 0;
    const hasPhone = !!(r.phone && String(r.phone).trim());
    const hasWeb = !!(r.website && String(r.website).trim());
    if (hasEmail) withEmail++;
    if (hasPhone) withPhone++;
    if (hasWeb) withWeb++;

    const p = matchProvince(r.address);
    if (p) {
      provCount[p.name]++;
      if (hasEmail) provEmail[p.name]++;
      if (hasPhone) provPhone[p.name]++;
      if (hasWeb) provWeb[p.name]++;
    } else {
      unknown++;
    }

    const cat = String(r.category || '').trim();
    if (cat) {
      catCount.set(cat, (catCount.get(cat) || 0) + 1);
      for (const w of new Set(tokens(cat))) kwCount.set(w, (kwCount.get(w) || 0) + 1);
    }
  }

  const mapped = total - unknown;
  const provinces = PROVINCES.map(p => {
    const count = provCount[p.name];
    return {
      name: p.name, short: p.short, region: p.region, count,
      share: round1(pct(count, mapped)),
      emailPct: round1(pct(provEmail[p.name], count)),
      phonePct: round1(pct(provPhone[p.name], count)),
      webPct: round1(pct(provWeb[p.name], count)),
    };
  }).sort((a, b) => b.count - a.count || a.short.localeCompare(b.short, 'vi'));

  const regions = REGIONS.map(name => {
    const count = provinces.filter(p => p.region === name).reduce((s, p) => s + p.count, 0);
    return { name, count, pct: round1(pct(count, total)) };
  });
  const unknownPct = round1(pct(unknown, total));

  const covered = provinces.filter(p => p.count > 0).length;
  const top3 = provinces.slice(0, 3).reduce((s, p) => s + p.count, 0);
  const categories = [...catCount.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'))
    .slice(0, 10)
    .map(([label, count]) => ({ label, count, pct: round1(pct(count, total)) }));
  const keywords = [...kwCount.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'))
    .slice(0, 36)
    .map(([word, count]) => ({ word, count }));

  return {
    total,
    mapped,
    unknown,
    unknownPct,
    covered,
    provinceTotal: PROVINCES.length,
    uncovered: PROVINCES.length - covered,
    top3Pct: round1(pct(top3, mapped)),
    avgPerCovered: covered ? Math.round(mapped / covered) : 0,
    distinctCategories: catCount.size,
    coverage: {
      email: round1(pct(withEmail, total)),
      phone: round1(pct(withPhone, total)),
      web: round1(pct(withWeb, total)),
    },
    top: provinces[0]?.count ? provinces[0] : null,
    provinces,
    regions,
    categories,
    keywords,
  };
}
