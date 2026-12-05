// Bảng giá và định dạng dùng chung cho trang cào thông tin, số dư và quản trị thanh toán.
// Giá thật nằm trong bảng `pricing` của Supabase (quản trị viên đổi được); các hằng số này chỉ là mặc định hiển thị.
export const vnd = n => `${Number(n || 0).toLocaleString('vi-VN')} đ`;

// Số khối tính tiền: làm tròn lên theo số doanh nghiệp mỗi khối (ví dụ 11 công ty = 2 khối nếu khối là 10).
export const unitsFor = (n, blockSize) => (n > 0 && blockSize > 0 ? Math.ceil(n / blockSize) : 0);

export const MAX_PER_REQUEST = 200;
export const TOPUP_MIN = 10000;
export const TOPUP_MAX = 50000000;

export const JOB_STATUS = { queued: 'Chờ xử lý', running: 'Đang cào', done: 'Hoàn tất', failed: 'Lỗi' };
export const TOPUP_STATUS = { pending: 'Chờ xác nhận', confirmed: 'Đã nạp', rejected: 'Từ chối' };
export const LEDGER_KIND = { topup: 'Nạp tiền', crawl: 'Cào thông tin', adjust: 'Điều chỉnh' };
