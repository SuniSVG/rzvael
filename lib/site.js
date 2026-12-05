// Thông tin công ty dùng chung cho header, footer, trang liên hệ, SEO.
// >>> THAY các giá trị rỗng bên dưới bằng thông tin thật của RZVAEL. Mục nào để trống sẽ tự ẩn khỏi footer / trang liên hệ.
export const SITE = {
  name: 'RZVAEL',
  tagline: 'Nơi kết nối doanh nghiệp',
  description:
    'RZVAEL là nền tảng kết nối doanh nghiệp: tra cứu, lọc và quản lý thông tin doanh nghiệp để tìm đúng đối tác, khách hàng và cơ hội hợp tác.',
  // Ưu tiên NEXT_PUBLIC_SITE_URL; trên Netlify tự dùng biến URL (tên miền chính của site).
  url: process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || 'http://localhost:3000',
  legalName: '',      // Tên pháp lý đầy đủ, ví dụ: Công ty TNHH ...
  taxCode: '',        // Mã số thuế / mã số doanh nghiệp
  address: '',        // Địa chỉ trụ sở
  email: '',          // Email liên hệ
  phone: '',          // Hotline
  hours: '',          // Giờ làm việc, ví dụ: Thứ 2 – Thứ 6, 8:30 – 17:30
  social: [           // { label: 'Facebook', href: 'https://...' }
  ],
};

// Thông tin nhận chuyển khoản nạp tiền. >>> ĐIỀN thông tin thật; để trống thì trang nạp chỉ hiện "liên hệ quản trị viên".
export const PAYMENT = {
  bank: '',           // Tên ngân hàng, ví dụ: Vietcombank
  accountNumber: '',  // Số tài khoản
  accountName: '',    // Tên chủ tài khoản (viết không dấu theo ngân hàng)
};

// Điều hướng công khai: sản phẩm trước, thông tin công ty sau.
export const NAV = [
  { href: '/#tinh-nang', label: 'Tính năng' },
  { href: '/doanh-nghiep', label: 'Doanh nghiệp' },
  { href: '/tinh-thanh', label: 'Tỉnh / thành' },
  { href: '/changelog', label: 'Cập nhật' },
  { href: '/about', label: 'Về chúng tôi' },
];
