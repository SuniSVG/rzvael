// Đường dẫn thân thiện với SEO. Chuyển tiếng Việt thành slug ASCII: bỏ dấu, đ → d, nối bằng dấu gạch.
export function slugify(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');
}

// Đường dẫn doanh nghiệp: tên (để người đọc và công cụ tìm kiếm hiểu) + khóa 8 ký tự (để tra cứu chính xác).
export const companyPath = x => `/doanh-nghiep/${slugify(x.company) || 'doanh-nghiep'}-${x.short_key}`;

const KEY_RE = /-([0-9a-f]{8})$/;
export const keyFromSlug = slug => {
  const m = KEY_RE.exec(String(slug || ''));
  return m ? m[1] : null;
};

export const provincePath = p => `/tinh-thanh/${slugify(p.short)}`;
