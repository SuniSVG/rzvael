// 34 tỉnh / thành phố của Việt Nam sau đợt sắp xếp đơn vị hành chính (hiệu lực từ 01/07/2025).
// lat/lng: tọa độ trung tâm hành chính của tỉnh / thành (điểm đại diện, không phải vị trí từng doanh nghiệp).
// q: từ khóa tìm kiếm trong danh bạ.
// aliases: tên cũ / cách viết khác thường gặp trong địa chỉ, ánh xạ về đơn vị mới sau sáp nhập.
// >>> Bảng aliases là dữ liệu cần rà soát: chỉnh tại đây nếu địa chỉ thực tế ghi tên khác.
//     Địa chỉ không khớp sẽ được báo "chưa xác định" thay vì đoán sai tỉnh.
export const PROVINCES = [
  { name: 'Thành phố Hà Nội', short: 'Hà Nội', q: 'Hà Nội', lat: 21.0285, lng: 105.8542, region: 'Bắc', aliases: ['ha noi', 'hanoi'] },
  { name: 'Thành phố Hải Phòng', short: 'Hải Phòng', q: 'Hải Phòng', lat: 20.8449, lng: 106.6881, region: 'Bắc', aliases: ['hai phong', 'hai duong'] },
  { name: 'Tỉnh Quảng Ninh', short: 'Quảng Ninh', q: 'Quảng Ninh', lat: 21.0064, lng: 107.2925, region: 'Bắc', aliases: ['quang ninh', 'ha long', 'mong cai', 'cam pha'] },
  { name: 'Tỉnh Cao Bằng', short: 'Cao Bằng', q: 'Cao Bằng', lat: 22.6657, lng: 106.257, region: 'Bắc', aliases: ['cao bang'] },
  { name: 'Tỉnh Lạng Sơn', short: 'Lạng Sơn', q: 'Lạng Sơn', lat: 21.8537, lng: 106.7615, region: 'Bắc', aliases: ['lang son'] },
  { name: 'Tỉnh Tuyên Quang', short: 'Tuyên Quang', q: 'Tuyên Quang', lat: 21.8237, lng: 105.228, region: 'Bắc', aliases: ['tuyen quang', 'ha giang'] },
  { name: 'Tỉnh Lai Châu', short: 'Lai Châu', q: 'Lai Châu', lat: 22.3964, lng: 103.4582, region: 'Bắc', aliases: ['lai chau'] },
  { name: 'Tỉnh Điện Biên', short: 'Điện Biên', q: 'Điện Biên', lat: 21.386, lng: 103.023, region: 'Bắc', aliases: ['dien bien'] },
  { name: 'Tỉnh Sơn La', short: 'Sơn La', q: 'Sơn La', lat: 21.3256, lng: 103.9188, region: 'Bắc', aliases: ['son la'] },
  { name: 'Tỉnh Lào Cai', short: 'Lào Cai', q: 'Lào Cai', lat: 22.4809, lng: 103.9755, region: 'Bắc', aliases: ['lao cai'] },
  { name: 'Tỉnh Thái Nguyên', short: 'Thái Nguyên', q: 'Thái Nguyên', lat: 21.5942, lng: 105.8482, region: 'Bắc', aliases: ['thai nguyen', 'bac kan'] },
  { name: 'Tỉnh Phú Thọ', short: 'Phú Thọ', q: 'Phú Thọ', lat: 21.3223, lng: 105.4019, region: 'Bắc', aliases: ['phu tho', 'vinh phuc', 'hoa binh'] },
  { name: 'Tỉnh Bắc Ninh', short: 'Bắc Ninh', q: 'Bắc Ninh', lat: 21.1861, lng: 106.0763, region: 'Bắc', aliases: ['bac ninh', 'bac giang'] },
  { name: 'Tỉnh Hưng Yên', short: 'Hưng Yên', q: 'Hưng Yên', lat: 20.6464, lng: 106.0511, region: 'Bắc', aliases: ['hung yen', 'thai binh'] },
  { name: 'Tỉnh Ninh Bình', short: 'Ninh Bình', q: 'Ninh Bình', lat: 20.2506, lng: 105.9745, region: 'Bắc', aliases: ['ninh binh', 'ha nam', 'nam dinh'] },
  { name: 'Tỉnh Thanh Hóa', short: 'Thanh Hóa', q: 'Thanh Hóa', lat: 19.8067, lng: 105.7852, region: 'Trung', aliases: ['thanh hoa'] },
  { name: 'Tỉnh Nghệ An', short: 'Nghệ An', q: 'Nghệ An', lat: 18.6796, lng: 105.6813, region: 'Trung', aliases: ['nghe an'] },
  { name: 'Tỉnh Hà Tĩnh', short: 'Hà Tĩnh', q: 'Hà Tĩnh', lat: 18.3428, lng: 105.9057, region: 'Trung', aliases: ['ha tinh'] },
  { name: 'Tỉnh Quảng Trị', short: 'Quảng Trị', q: 'Quảng Trị', lat: 16.7404, lng: 107.1854, region: 'Trung', aliases: ['quang tri', 'quang binh'] },
  { name: 'Thành phố Huế', short: 'Huế', q: 'Huế', lat: 16.4637, lng: 107.5909, region: 'Trung', aliases: ['hue', 'thua thien hue'] },
  { name: 'Thành phố Đà Nẵng', short: 'Đà Nẵng', q: 'Đà Nẵng', lat: 16.0544, lng: 108.2022, region: 'Trung', aliases: ['da nang', 'quang nam'] },
  { name: 'Tỉnh Quảng Ngãi', short: 'Quảng Ngãi', q: 'Quảng Ngãi', lat: 15.1214, lng: 108.8044, region: 'Trung', aliases: ['quang ngai'] },
  { name: 'Tỉnh Gia Lai', short: 'Gia Lai', q: 'Gia Lai', lat: 13.9833, lng: 108.0, region: 'Trung', aliases: ['gia lai', 'binh dinh'] },
  { name: 'Tỉnh Khánh Hòa', short: 'Khánh Hòa', q: 'Khánh Hòa', lat: 12.2388, lng: 109.1967, region: 'Trung', aliases: ['khanh hoa', 'nha trang'] },
  { name: 'Tỉnh Lâm Đồng', short: 'Lâm Đồng', q: 'Lâm Đồng', lat: 11.9404, lng: 108.4583, region: 'Trung', aliases: ['lam dong', 'da lat', 'binh thuan', 'ninh thuan'] },
  { name: 'Tỉnh Đắk Lắk', short: 'Đắk Lắk', q: 'Đắk Lắk', lat: 12.71, lng: 108.2378, region: 'Trung', aliases: ['dak lak', 'dak nong'] },
  { name: 'Thành phố Hồ Chí Minh', short: 'TP. Hồ Chí Minh', q: 'Hồ Chí Minh', lat: 10.8231, lng: 106.6297, region: 'Nam', aliases: ['ho chi minh', 'tp hcm', 'tphcm', 'hcm', 'sai gon', 'saigon', 'binh duong'] },
  { name: 'Tỉnh Đồng Nai', short: 'Đồng Nai', q: 'Đồng Nai', lat: 10.9574, lng: 106.8426, region: 'Nam', aliases: ['dong nai', 'binh phuoc', 'bien hoa'] },
  { name: 'Tỉnh Tây Ninh', short: 'Tây Ninh', q: 'Tây Ninh', lat: 11.3129, lng: 106.0989, region: 'Nam', aliases: ['tay ninh', 'long an'] },
  { name: 'Thành phố Cần Thơ', short: 'Cần Thơ', q: 'Cần Thơ', lat: 10.0452, lng: 105.7469, region: 'Nam', aliases: ['can tho', 'soc trang', 'hau giang'] },
  { name: 'Tỉnh Vĩnh Long', short: 'Vĩnh Long', q: 'Vĩnh Long', lat: 10.2537, lng: 105.9722, region: 'Nam', aliases: ['vinh long', 'tra vinh', 'ben tre'] },
  { name: 'Tỉnh Đồng Tháp', short: 'Đồng Tháp', q: 'Đồng Tháp', lat: 10.4938, lng: 105.6882, region: 'Nam', aliases: ['dong thap'] },
  { name: 'Tỉnh An Giang', short: 'An Giang', q: 'An Giang', lat: 10.5216, lng: 105.1259, region: 'Nam', aliases: ['an giang', 'kien giang'] },
  { name: 'Tỉnh Cà Mau', short: 'Cà Mau', q: 'Cà Mau', lat: 9.1769, lng: 105.1524, region: 'Nam', aliases: ['ca mau', 'bac lieu'] },
];

export const PROVINCE_COUNT = PROVINCES.length; // 34
export const PROVINCE_BY_NAME = Object.fromEntries(PROVINCES.map(p => [p.name, p]));

// Chuẩn hóa: bỏ dấu tiếng Việt, đổi đ → d, đổi mọi ký tự khác thành khoảng trắng.
const normalize = s => ` ${String(s || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

const INDEX = PROVINCES.map(p => {
  const terms = new Set([p.short, p.q, p.name, ...p.aliases].map(t => normalize(t).trim()).filter(Boolean));
  return { province: p, terms: [...terms].map(t => ` ${t} `) };
});

// Tìm tỉnh trong địa chỉ. Địa chỉ Việt Nam thường ghi tỉnh ở cuối nên ưu tiên lần xuất hiện cuối cùng;
// cùng vị trí thì ưu tiên cụm dài hơn. Trả về null nếu không khớp (không đoán).
export function matchProvince(address) {
  const text = normalize(address);
  if (!text.trim()) return null;
  let best = null;
  for (const { province, terms } of INDEX) {
    for (const t of terms) {
      const at = text.lastIndexOf(t);
      if (at === -1) continue;
      if (!best || at > best.at || (at === best.at && t.length > best.len)) {
        best = { province, at, len: t.length };
      }
    }
  }
  return best ? best.province : null;
}

// Đếm số doanh nghiệp theo tỉnh từ danh sách địa chỉ.
export function countByProvince(addresses) {
  const counts = Object.fromEntries(PROVINCES.map(p => [p.name, 0]));
  let unknown = 0;
  for (const a of addresses) {
    const p = matchProvince(a);
    if (p) counts[p.name] += 1; else unknown += 1;
  }
  return { counts, unknown, total: addresses.length };
}
