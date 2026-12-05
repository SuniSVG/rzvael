import Legal from '@/components/Legal';

export const metadata = { title: 'Chính sách bảo mật', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <Legal title="Chính sách bảo mật" updated="04/12/2026">
      <p>RZVAEL tôn trọng quyền riêng tư của bạn. Trang này giải thích chúng tôi thu thập, sử dụng và bảo vệ thông tin như thế nào.</p>
      <h2>1. Thông tin chúng tôi thu thập</h2>
      <ul>
        <li><b>Thông tin tài khoản:</b> họ tên, công ty, email và mật khẩu khi bạn đăng ký (mật khẩu được dịch vụ xác thực xử lý và không lưu dạng văn bản thường).</li>
        <li><b>Tin nhắn liên hệ:</b> họ tên, email, công ty, số điện thoại (nếu có) và nội dung bạn gửi qua biểu mẫu.</li>
        <li><b>Dữ liệu doanh nghiệp:</b> thông tin liên hệ doanh nghiệp do quản trị viên nhập hoặc đồng bộ vào hệ thống.</li>
        <li><b>Cookie phiên:</b> dùng để duy trì trạng thái đăng nhập.</li>
      </ul>
      <h2>2. Mục đích sử dụng</h2>
      <p>Để cung cấp và bảo mật tài khoản, phản hồi yêu cầu hỗ trợ, vận hành và cải thiện dịch vụ, và gửi email hệ thống (xác nhận email, đặt lại mật khẩu).</p>
      <h2>3. Lưu trữ và bảo vệ</h2>
      <p>Dữ liệu được lưu trên hệ thống có kiểm soát truy cập chặt chẽ: người dùng chỉ xem được hồ sơ của mình, email và số điện thoại cá nhân chỉ hiển thị khi bạn bật chế độ kết nối, và chỉ quản trị viên mới thêm, sửa, xóa dữ liệu doanh nghiệp. Không biện pháp nào an toàn tuyệt đối, nhưng chúng tôi áp dụng các biện pháp hợp lý để bảo vệ thông tin.</p>
      <h2>4. Chia sẻ thông tin</h2>
      <p>Chúng tôi không bán thông tin cá nhân của bạn. Thông tin chỉ được chia sẻ với nhà cung cấp hạ tầng phục vụ vận hành dịch vụ, hoặc khi pháp luật yêu cầu.</p>
      <h2>5. Quyền của bạn</h2>
      <p>Bạn có thể xem và sửa họ tên, công ty trong trang Hồ sơ, đổi mật khẩu, hoặc yêu cầu xóa tài khoản và dữ liệu liên quan bằng cách liên hệ với chúng tôi.</p>
      <h2>6. Thay đổi chính sách</h2>
      <p>Chính sách có thể được cập nhật; ngày cập nhật cuối được ghi ở đầu trang.</p>
    </Legal>
  );
}
