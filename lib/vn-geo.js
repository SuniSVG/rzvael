// Đường bao lãnh thổ Việt Nam đất liền, dựng thủ công ở mức tổng quan (kinh độ, vĩ độ).
// Đủ để định vị 34 tỉnh / thành trên bản đồ. Ranh giới chi tiết từng tỉnh nên thay bằng dữ liệu hành chính chính thức khi cần.
// Hình chiếu: phẳng, co theo cos(vĩ độ trung bình), trục y đảo để phía bắc ở trên.
const OUTLINE = [
  // Bờ biển phía đông, từ Móng Cái xuống Cà Mau
  [107.97, 21.53], [107.55, 21.35], [107.08, 20.95], [106.75, 20.7], [106.5, 20.2], [106.2, 19.9],
  [105.9, 19.4], [105.75, 18.7], [106.0, 18.3], [106.45, 17.8], [106.6, 17.5], [107.2, 16.7],
  [107.6, 16.25], [108.2, 16.05], [108.7, 15.5], [108.95, 15.0], [109.2, 14.0], [109.3, 13.2],
  [109.25, 12.5], [109.15, 11.9], [108.9, 11.3], [108.5, 10.9], [107.9, 10.6], [107.1, 10.35],
  [106.75, 9.9], [106.5, 9.5], [106.1, 9.1], [105.5, 8.6], [104.8, 8.6],
  // Bờ biển phía tây, lên Hà Tiên
  [104.9, 9.3], [104.7, 9.9], [104.5, 10.4],
  // Biên giới Campuchia
  [104.8, 10.6], [105.2, 10.9], [105.9, 11.2], [106.4, 11.5], [106.9, 11.8], [107.4, 12.1],
  [107.6, 12.6], [107.5, 13.5], [107.5, 14.3], [107.5, 14.9],
  // Biên giới Lào
  [107.4, 15.6], [107.1, 16.4], [106.6, 17.2], [105.8, 17.7], [105.0, 18.4], [104.2, 19.0],
  [104.6, 19.6], [104.1, 20.3], [103.3, 21.1], [102.8, 21.6], [102.4, 22.4],
  // Biên giới Trung Quốc, từ Lai Châu sang Móng Cái
  [102.5, 22.7], [103.2, 22.8], [103.9, 22.9], [104.6, 23.2], [105.3, 23.3], [106.2, 23.1],
  [106.6, 22.6], [106.7, 22.2], [106.8, 21.8], [107.2, 21.5],
];

const LAT0 = 16.5;
const KX = Math.cos((LAT0 * Math.PI) / 180);

export function projectPoint(lng, lat) {
  return [(lng - 102) * KX, 24 - lat];
}

const pts = OUTLINE.map(([lng, lat]) => projectPoint(lng, lat));
const PAD = 0.35;
const minX = Math.min(...pts.map(p => p[0])) - PAD;
const maxX = Math.max(...pts.map(p => p[0])) + PAD;
const minY = Math.min(...pts.map(p => p[1])) - PAD;
const maxY = Math.max(...pts.map(p => p[1])) + PAD;

export const VN_VIEWBOX = `${minX.toFixed(3)} ${minY.toFixed(3)} ${(maxX - minX).toFixed(3)} ${(maxY - minY).toFixed(3)}`;

export const VN_PATH =
  'M' + pts.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L') + 'Z';
