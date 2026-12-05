// Nhãn hiển thị cho tính năng theo dõi. Khóa (key) khớp với ràng buộc CHECK trong schema.sql.
export const STAGES = [
  ['watching', 'Đang theo dõi'],
  ['contacted', 'Đã liên hệ'],
  ['interested', 'Quan tâm'],
  ['negotiating', 'Đang đàm phán'],
  ['won', 'Thành công'],
  ['lost', 'Không phù hợp'],
];
export const STAGE_LABEL = Object.fromEntries(STAGES);

export const ACTIVITY_KINDS = [
  ['note', 'Ghi chú'],
  ['call', 'Cuộc gọi'],
  ['email', 'Email'],
  ['meeting', 'Gặp mặt'],
  ['message', 'Tin nhắn'],
  ['task', 'Việc cần làm'],
];
export const KIND_LABEL = Object.fromEntries(ACTIVITY_KINDS);

export const FIELD_LABEL = {
  company: 'Tên doanh nghiệp',
  emails: 'Email',
  phone: 'Điện thoại',
  website: 'Website',
  address: 'Địa chỉ',
  category: 'Ngành nghề',
  rating: 'Đánh giá',
  link: 'Bản đồ',
};

// Giá trị rỗng hiển thị rõ ràng thay vì để trống.
export const shown = v => (v === null || v === undefined || v === '' ? '(trống)' : String(v));

export const changeTitle = c => (c.change_type === 'created'
  ? 'Ghi nhận doanh nghiệp mới'
  : `${FIELD_LABEL[c.field] || c.field} đã thay đổi`);
