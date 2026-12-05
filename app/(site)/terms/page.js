import Legal from '@/components/Legal';

export const metadata = { title: 'Điều khoản sử dụng', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <Legal title="Điều khoản sử dụng" updated="04/12/2026">
      <p>Khi tạo tài khoản hoặc sử dụng RZVAEL, bạn đồng ý với các điều khoản dưới đây.</p>
      <h2>1. Dịch vụ</h2>
      <p>RZVAEL là nền tảng kết nối doanh nghiệp, cho phép tra cứu, lọc và xuất thông tin doanh nghiệp. Chúng tôi có thể cập nhật, thay đổi hoặc tạm ngừng một phần dịch vụ khi cần thiết.</p>
      <h2>2. Tài khoản</h2>
      <p>Bạn chịu trách nhiệm bảo mật mật khẩu và mọi hoạt động trong tài khoản của mình. Thông tin đăng ký cần chính xác. Quyền thêm, sửa, xóa dữ liệu chỉ dành cho tài khoản quản trị.</p>
      <h2>3. Sử dụng hợp lệ</h2>
      <p>Bạn không được dùng dữ liệu từ RZVAEL để gửi thư rác, quấy rối, lừa đảo hay vi phạm pháp luật; không cố truy cập trái phép, can thiệp hoặc làm gián đoạn hệ thống. Khi liên hệ doanh nghiệp bằng dữ liệu xuất ra, bạn tuân thủ quy định pháp luật về quảng cáo, bảo vệ dữ liệu cá nhân và chống thư rác.</p>
      <h2>4. Dữ liệu và quyền sở hữu</h2>
      <p>Thông tin doanh nghiệp hiển thị trên RZVAEL có thể được tổng hợp từ nhiều nguồn và có thể chưa đầy đủ hoặc chưa cập nhật. Bạn nên kiểm tra lại trước khi dựa vào dữ liệu để ra quyết định. Giao diện, thương hiệu và mã nguồn của RZVAEL thuộc quyền sở hữu của chúng tôi.</p>
      <h2>5. Giới hạn trách nhiệm</h2>
      <p>Dịch vụ được cung cấp trên cơ sở “như hiện có”. Trong phạm vi pháp luật cho phép, RZVAEL không chịu trách nhiệm đối với thiệt hại gián tiếp phát sinh từ việc sử dụng hoặc không thể sử dụng dịch vụ.</p>
      <h2>6. Chấm dứt</h2>
      <p>Chúng tôi có thể tạm khóa hoặc xóa tài khoản vi phạm điều khoản này. Bạn có thể ngừng sử dụng bất cứ lúc nào.</p>
      <h2>7. Thay đổi điều khoản</h2>
      <p>Điều khoản có thể được cập nhật. Phiên bản mới có hiệu lực khi đăng tải trên trang này.</p>
    </Legal>
  );
}
