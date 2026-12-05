export const metadata = {
  title: 'Changelog',
  description: 'Nhật ký thay đổi của RZVAEL theo phiên bản: tính năng mới, cải tiến và sửa lỗi.',
  alternates: { canonical: '/changelog' },
};

// Mỗi bản phát hành: phiên bản, ngày, và danh sách thay đổi. Thêm bản mới lên đầu danh sách.
const RELEASES = [
  {
    version: '4.7.0',
    date: '05/12/2026',
    title: 'Đăng nhập bằng Google, bảo mật nâng cao, kiểm thử tự động',
    groups: [
      { type: 'Mới', items: [
        'Đăng nhập và đăng ký bằng tài khoản Google. Một cú bấm, không cần nhớ mật khẩu. Tài khoản Google mới sẽ có sẵn họ tên.',
        'Khi bạn hủy ở màn hình Google, trang đăng nhập hiện đúng thông báo “Bạn đã hủy đăng nhập bằng Google” thay vì báo lỗi chung.',
      ]},
      { type: 'Bảo mật', items: [
        'Thêm các header bảo mật cho toàn site: chống nhúng iframe, chống đoán kiểu nội dung, giới hạn quyền trình duyệt, HSTS khi chạy thật.',
        'Chính sách nguồn nội dung (CSP) đang ở chế độ theo dõi, chưa chặn, để kiểm tra trước khi bật bắt buộc.',
        'Đường dẫn quay lại sau đăng nhập chỉ nhận đường dẫn nội bộ, bỏ query và hash, không bao giờ quay về trang đăng nhập.',
      ]},
      { type: 'Cải tiến', items: [
        'Cảnh báo cấu hình ngay khi build nếu thiếu hoặc sai biến môi trường Supabase, kể cả khi gắn nhầm khóa bí mật vào biến công khai.',
        'Trang xác nhận email và đăng nhập Google nhận biết trường hợp link đã dùng: nếu phiên đã có sẵn thì coi như thành công.',
      ]},
      { type: 'Kiểm thử', items: [
        'Bộ kiểm thử tự động (npm test) cho đăng nhập, origin sau proxy, cấu hình, quy tắc giá cào thông tin, slug, CSV và tỉnh / thành.',
      ]},
    ],
  },
  {
    version: '4.5.0',
    date: '05/12/2026',
    title: 'Theo dõi doanh nghiệp và cá nhân, lịch sử thay đổi, sửa lỗi SEO kỹ thuật',
    groups: [
      { type: 'Mới', items: [
        'Theo dõi doanh nghiệp: bật “Theo dõi” trên hồ sơ để xem mọi biến động về email, điện thoại, website, địa chỉ, ngành nghề, đánh giá và bản đồ.',
        'Lịch sử thay đổi cho từng doanh nghiệp, ghi tự động mỗi khi dữ liệu nhập vào khác với dữ liệu cũ. Nhập lại cùng dữ liệu không tạo bản ghi nhiễu.',
        'Trang quản lý theo dõi cho từng doanh nghiệp: giai đoạn làm việc, ghi chú riêng, danh sách cá nhân đầu mối và nhật ký tương tác (cuộc gọi, email, gặp mặt).',
        'Theo dõi cá nhân trong mục Kết nối (chỉ với người đã bật “Sẵn sàng kết nối”). Mục Theo dõi gom biến động, doanh nghiệp và cá nhân vào một nơi.',
      ]},
      { type: 'Cải tiến SEO', items: [
        'Sửa canonical: trước đây các trang không khai báo riêng đều trỏ về trang chủ. Nay mỗi trang có canonical của chính nó.',
        'Sơ đồ trang đọc đủ toàn bộ hồ sơ doanh nghiệp, không còn bị cắt ở 1.000 dòng.',
        'Dữ liệu có cấu trúc đầy đủ hơn: WebSite có ô tìm kiếm, Organization, WebPage có ngày cập nhật, trang tỉnh có tọa độ và số liệu.',
        'robots.txt chặn trang đăng nhập và các tổ hợp bộ lọc trùng lặp trong danh bạ.',
        'Mô tả hồ sơ ngắn gọn hơn, đủ trong vùng hiển thị của kết quả tìm kiếm; ảnh chia sẻ mạng xã hội dùng logo chung.',
      ]},
      { type: 'Sửa lỗi', items: [
        'Thống kê ngành nghề trên trang tỉnh / thành đếm đủ dữ liệu thay vì chỉ 1.000 dòng đầu.',
      ]},
    ],
  },
  {
    version: '4.4.0',
    date: '05/12/2026',
    title: 'SEO mạnh hơn, hồ sơ riêng cho từng doanh nghiệp, danh sách theo dõi',
    groups: [
      { type: 'Mới', items: [
        'Trang riêng cho mỗi doanh nghiệp (/doanh-nghiep/ten-doanh-nghiep-xxxxxxxx) với địa chỉ cố định, dữ liệu có cấu trúc và liên kết cùng ngành.',
        'Trang tỉnh / thành cho cả 34 địa bàn (/tinh-thanh/ten-tinh), có số liệu, ngành nổi bật và doanh nghiệp mới cập nhật.',
        'Lưu doanh nghiệp vào danh sách theo dõi riêng (mục Đã lưu), chỉ bạn nhìn thấy.',
        'Danh bạ đồng bộ bộ lọc và trang lên đường dẫn, nên bạn có thể gửi kết quả cho đồng nghiệp.',
        'Sắp xếp danh bạ theo thời gian cập nhật hoặc tên; sao chép liên kết trực tiếp tới hồ sơ.',
        'Ô tìm kiếm ngay trên trang chủ.',
      ]},
      { type: 'Cải tiến', items: [
        'Sơ đồ trang tự động gồm trang chính, tỉnh / thành và hồ sơ doanh nghiệp.',
        'Dữ liệu có cấu trúc (Organization, BreadcrumbList, CollectionPage, WebSite) giúp kết quả tìm kiếm hiển thị đầy đủ hơn.',
        'Trang danh bạ có sẵn danh sách liên kết để công cụ tìm kiếm đọc được, không chỉ dựa vào tương tác.',
        'Đường dẫn cũ của doanh nghiệp tự chuyển về đường dẫn chuẩn khi tên thay đổi.',
      ]},
    ],
  },
  {
    version: '4.3.0',
    date: '05/12/2026',
    title: 'Hồ sơ chi tiết doanh nghiệp, bỏ Thống kê và Tuyển dụng',
    groups: [
      { type: 'Mới', items: [
        'Hồ sơ chi tiết cho từng doanh nghiệp: email, điện thoại, website, địa chỉ được nhóm rõ ràng.',
        'Dấu hiệu đủ kênh liên hệ (email, điện thoại, website, địa chỉ) để biết nên liên hệ theo cách nào.',
        'Khu vực: tỉnh / thành và vùng được suy ra từ địa chỉ; không khớp thì báo “chưa xác định”, không đoán.',
        'Thông tin dữ liệu: cập nhật gần nhất, thời điểm ghi nhận lần đầu và nguồn dữ liệu.',
        'Mục Cùng ngành: xem nhanh các doanh nghiệp khác trong cùng ngành và mở từng hồ sơ.',
        'Nhấn Esc để đóng hồ sơ; thẻ doanh nghiệp hiển thị tỉnh / thành.',
      ]},
      { type: 'Thay đổi', items: [
        'Bỏ trang Thống kê và trang Tuyển dụng (công khai và trong khu vực thành viên). Đường dẫn cũ tự chuyển hướng.',
        'Thương hiệu viết thống nhất là RZVAEL, với logo mới.',
      ]},
    ],
  },
  {
    version: '4.2.0',
    date: '04/12/2026',
    title: 'Bỏ bản đồ, chuyển sang trang Thống kê',
    groups: [
      { type: 'Mới', items: [
        'Trang Thống kê: bảng chi tiết 34 tỉnh / thành, sơ đồ phân bố, biểu đồ tròn theo vùng và biểu đồ cột top 10.',
        'Chỉ số đo lường: độ phủ email, số điện thoại, website; mức tập trung; số tỉnh chưa có doanh nghiệp.',
        'Từ khóa ngành nghề và ô tìm kiếm nhanh dẫn sang danh bạ.',
      ]},
      { type: 'Thay đổi', items: [
        'Bỏ trang Bản đồ. Đường dẫn cũ /ban-do tự chuyển sang Thống kê.',
      ]},
    ],
  },
  {
    version: '4.1.0',
    date: '04/12/2026',
    title: 'Kết nối quản lý & nhân sự, bản đồ tự dựng',
    groups: [
      { type: 'Mới', items: [
        'Kết nối quản lý và nhân sự: bật “Sẵn sàng kết nối” trong hồ sơ, tìm người phù hợp và gửi lời mời có lời nhắn.',
        'Tin tuyển dụng công khai theo khu vực làm việc, do thành viên đăng và quản lý.',
        'Trang chủ có doanh nghiệp thật từ nguồn đăng ký công khai, thay cho dữ liệu mẫu.',
      ]},
      { type: 'Cải tiến', items: [
        'Bản đồ Việt Nam được dựng lại ngay trên nền tảng, không phụ thuộc dịch vụ bản đồ bên ngoài.',
        'Điều hướng theo nhóm chức năng rõ ràng hơn; nội dung trang công khai tập trung vào lợi ích cho người dùng.',
      ]},
    ],
  },
  {
    version: '4.0.0',
    date: '04/12/2026',
    title: 'Làm mới giao diện và bản đồ',
    groups: [
      { type: 'Mới', items: [
        'Trang chủ dạng landing page: giới thiệu sản phẩm, tour trải nghiệm, quy trình và câu hỏi thường gặp.',
        'Bản đồ Việt Nam hai chiều hiển thị đủ 34 tỉnh / thành sau sắp xếp đơn vị hành chính (từ 01/07/2025).',
        'Trang Changelog thay thế trang Lịch sử nhập. Đường dẫn cũ /lich-su tự chuyển sang trang này.',
      ]},
      { type: 'Cải tiến', items: [
        'Danh bạ hiển thị dạng thẻ doanh nghiệp thay cho bảng dày đặc, kèm bộ lọc theo tỉnh / thành.',
        'Doanh nghiệp được gán tỉnh / thành dựa trên địa chỉ, có ánh xạ tên cũ sau sáp nhập.',
        'Giao diện thống nhất màu sắc, khoảng cách và chữ trên mọi trang công khai.',
      ]},
      { type: 'Sửa lỗi', items: [
        'Khắc phục trang trắng khi chưa hoàn tất cấu hình hệ thống: trang vẫn hiển thị và báo rõ thiếu cấu hình.',
        'Middleware không còn làm lỗi máy chủ khi thiếu biến môi trường.',
        'Bản đồ không còn hiển thị quả cầu trống; số liệu theo tỉnh được tính lại chính xác hơn.',
      ]},
    ],
  },
  {
    version: '3.0.0',
    date: 'Trước đó',
    title: 'Phiên bản nền tảng ban đầu',
    groups: [
      { type: 'Mới', items: [
        'Danh bạ doanh nghiệp có tìm kiếm, lọc theo email và số điện thoại.',
        'Xuất CSV theo bộ lọc cho thành viên đăng nhập.',
        'Quản trị viên tải dữ liệu lên, quản lý tài khoản và phân quyền.',
      ]},
    ],
  },
];

const TYPE_CLASS = { 'Mới': 'new', 'Cải tiến': 'imp', 'Sửa lỗi': 'fix' };

export default function ChangelogPage() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Changelog</p>
          <h1>Nhật ký thay đổi</h1>
          <p className="lead">Mỗi phiên bản ghi lại những gì đã thay đổi trên RZVAEL: tính năng mới, cải tiến và sửa lỗi.</p>
        </div>
      </div>
      <section className="section-tight">
        <div className="container narrow">
          <ol className="cl-list">
            {RELEASES.map(r => (
              <li key={r.version} className="cl-item">
                <div className="cl-head">
                  <span className="cl-ver">v{r.version}</span>
                  <span className="muted">{r.date}</span>
                </div>
                <h2 className="cl-title">{r.title}</h2>
                {r.groups.map(g => (
                  <div key={g.type} className="cl-group">
                    <span className={`cl-tag ${TYPE_CLASS[g.type] || ''}`}>{g.type}</span>
                    <ul>{g.items.map(it => <li key={it}>{it}</li>)}</ul>
                  </div>
                ))}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
