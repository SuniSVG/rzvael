# RZVAEL Web

Nền tảng **RZVAEL — Nơi kết nối doanh nghiệp**. Next.js (App Router) + Supabase (Auth và Postgres). Logo nằm tại `public/logo.png`.

## Tính năng
- **Công khai, không cần đăng nhập**: trang chủ, Về RZVAEL, Liên hệ, Điều khoản, Chính sách bảo mật, **Doanh nghiệp** (tìm kiếm, lọc, hồ sơ chi tiết gồm kênh liên hệ, khu vực, thông tin dữ liệu và doanh nghiệp cùng ngành), **Changelog** (nhật ký thay đổi theo phiên bản).
- **Thành viên đăng nhập**: xuất CSV theo bộ lọc, xem toàn bộ cột gốc, hồ sơ cá nhân (đổi họ tên, công ty, chức danh, khu vực, mật khẩu), kết nối với quản lý và nhân sự.
- **Kết nối**: `/app/ket-noi` để tìm quản lý và nhân sự, gửi và trả lời lời mời.
- **Cào thông tin** (`/app/cao`): chọn doanh nghiệp có website, xem giá, gửi yêu cầu; xem nhân sự và trang đã đọc.
- **Số dư** (`/app/vi`): xem số dư, lịch sử biến động, tạo mã nạp tiền.
- **Quản trị viên**: tải lên file CSV/JSON; quản lý tài khoản và cấp / bỏ quyền quản trị; **Thanh toán** (`/app/admin/thanh-toan`): đổi bảng giá, xác nhận nạp tiền, điều chỉnh số dư, xem yêu cầu cào.
- Đăng ký, đăng nhập, quên mật khẩu, đặt lại mật khẩu (gửi link qua email).

## Migration v4.6: cào thông tin và thanh toán
Chạy lại `supabase/schema.sql` trong SQL Editor (phần 13 và 14). Thêm:
- **Cào thông tin**: thành viên chọn doanh nghiệp có website, gửi yêu cầu, máy chủ quét (VPS) đọc website và ghi nhân sự, trang vào `website_pages` và `company_staff`. Kết quả chỉ hiện với thành viên đã mở khóa công ty đó.
- **Bảng giá** (`pricing`): mặc định 5.000 đ mỗi 10 doanh nghiệp, làm tròn lên theo khối. Admin đổi được trong trang Thanh toán. Công ty đã mở khóa không bị tính lại. Quản trị viên cào miễn phí.
- **Số dư và nạp tiền**: sổ cái `credit_ledger` chỉ ghi qua hàm. Thành viên tạo mã nạp, chuyển khoản kèm mã; admin bấm “Đã nhận tiền” để cộng số dư. Yêu cầu cào lỗi hoặc bị dừng được **hoàn tiền tự động**.

Trước khi mở cho khách, điền thông tin chuyển khoản trong `lib/site.js` (`PAYMENT`). Nếu để trống, trang nạp chỉ hiện mã và yêu cầu liên hệ quản trị viên.

Lưu ý: chưa có cổng thanh toán tự động. Việc xác nhận chuyển khoản là thủ công. Có thể nối SePay hoặc cổng khác sau này để tự xác nhận theo nội dung chuyển khoản.

Máy chủ quét (VPS, dự án rzvael-vps) phải đang chạy với tài khoản admin thì các yêu cầu cào mới được xử lý.

## Migration v4.5
Chạy lại `supabase/schema.sql` trong SQL Editor (phần 12). Thêm các bảng `company_follows`, `company_contacts`, `company_activities`, `person_follows`, `lead_changes`, trigger ghi lịch sử, các hàm `my_followed_people` và `can_follow_person`, cùng RLS. Lịch sử thay đổi chỉ ghi từ thời điểm chạy migration; dữ liệu cũ không được hồi tố.

## Migration v4.4
Chạy lại `supabase/schema.sql` trong SQL Editor. Phần mới thêm cột `leads.short_key` (trigger tự tính, cũng backfill dữ liệu cũ) và bảng `saved_leads` với RLS. Không cần xóa dữ liệu.

## Điền thông tin công ty
Mở `lib/site.js` và điền tên pháp lý, mã số thuế, địa chỉ, email, hotline, giờ làm việc, mạng xã hội. Đặt `NEXT_PUBLIC_SITE_URL` thành tên miền thật khi triển khai.

## Cài đặt
1. Cài Node.js 18.18+.
2. Tạo project Supabase. Mở **SQL Editor**, dán toàn bộ `supabase/schema.sql` rồi chạy. File này chạy lại nhiều lần vẫn an toàn.
3. Trong **Authentication > URL Configuration**, thêm vào Redirect URLs: `http://localhost:3000/auth/callback` (và địa chỉ production khi triển khai).
4. Sao chép `.env.example` thành `.env.local`, điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings > API). **Không** đưa service_role key vào đây.
5. `npm install` rồi `npm run dev`, mở http://localhost:3000.
6. Đăng ký tài khoản của bạn trên web. Sau đó, trong SQL Editor, chạy:
   `update public.profiles set role = 'admin' where email = 'email-cua-ban@example.com';`

## Cấu trúc trang
| Đường dẫn | Quyền truy cập | Nội dung |
|---|---|---|
| `/` | Công khai | Trang giới thiệu, số liệu tổng quan |
| `/doanh-nghiep` | Công khai | Danh bạ (bộ lọc đồng bộ lên URL); xuất CSV khi đăng nhập |
| `/doanh-nghiep/[tên]-[khóa]` | Công khai | Hồ sơ riêng từng doanh nghiệp, render trên server, có canonical và JSON-LD |
| `/tinh-thanh` và `/tinh-thanh/[tỉnh]` | Công khai | Trang 34 tỉnh / thành, tạo sẵn lúc build |
| `/app/da-luu` | Đăng nhập | Danh sách doanh nghiệp đã lưu |
| `/app/theo-doi` | Đăng nhập | Biến động, doanh nghiệp và cá nhân đang theo dõi |
| `/app/theo-doi/[id]` | Đăng nhập | Hồ sơ theo dõi một doanh nghiệp: giai đoạn, ghi chú, cá nhân đầu mối, nhật ký, lịch sử thay đổi |
| `/sitemap.xml` | Công khai | Sơ đồ trang động (tối đa 5.000 hồ sơ mới nhất) |
| `/app/ket-noi` | Đăng nhập | Tìm và kết nối quản lý, nhân sự |
| `/changelog` | Công khai | Nhật ký thay đổi |
| `/app/profile` | Đăng nhập | Hồ sơ |
| `/app/cao` | Đăng nhập | Cào thông tin doanh nghiệp (trả phí theo khối; admin miễn phí) |
| `/app/vi` | Đăng nhập | Số dư, nạp tiền |
| `/app/upload` | Quản trị | Tải lên dữ liệu |
| `/app/admin/thanh-toan` | Quản trị | Bảng giá, xác nhận nạp, điều chỉnh số dư |
| `/app/admin/users` | Quản trị | Quản lý tài khoản |

Đường dẫn cũ `/app/leads`, `/app/imports` và `/lich-su`, `/ban-do`, `/thong-ke`, `/tuyen-dung` và `/app/tuyen-dung` tự chuyển hướng sang trang mới.

## Ghi chú về dữ liệu tỉnh / thành
`lib/provinces.js` chứa 34 tỉnh / thành sau sắp xếp đơn vị hành chính (2025), kèm tọa độ trung tâm và bảng tên cũ / alias. Bảng alias cần được rà soát với dữ liệu thực tế; địa chỉ không khớp sẽ được báo là "chưa xác định" thay vì gán sai tỉnh.

## Bảo mật
- **Quyền được kiểm tra ở Postgres**, không chỉ ở giao diện. Khách (anon) chỉ đọc được các cột được liệt kê trong `schema.sql`; cột `raw` (toàn bộ cột gốc), bảng `profiles` và mọi thao tác ghi đều bị chặn.
- Bảng `profiles` bật RLS: mỗi người chỉ thấy hồ sơ của mình; admin thấy tất cả.
- Người dùng không tự nâng quyền được: cột `role` không có quyền UPDATE; đổi vai trò đi qua hàm `set_user_role` chỉ dành cho admin.
- Bảng `leads`, `imports`: khách và thành viên chỉ đọc; chỉ admin ghi, sửa, xóa.
- Header HTTP: Content-Security-Policy giới hạn nguồn tải tài nguyên, `X-Frame-Options: DENY` chống nhúng iframe, HSTS khi production.
- Lưu ý: dữ liệu công khai có thể bị tải về bằng API với anon key. Nếu muốn hạn chế, bật giới hạn tần suất ở tầng CDN / reverse proxy, hoặc quay lại yêu cầu đăng nhập cho từng trang cụ thể.
- Dữ liệu có thể chứa email và số điện thoại cá nhân. Hãy kiểm tra nghĩa vụ bảo vệ dữ liệu cá nhân theo pháp luật Việt Nam trước khi công khai.

## Triển khai

### Netlify (đã có sẵn `netlify.toml`)
1. Đẩy code lên GitHub/GitLab, rồi trong Netlify chọn **Add new site > Import an existing project**.
2. Netlify tự đọc `netlify.toml`: lệnh build `npm run build`, Node 22, plugin `@netlify/plugin-nextjs`. Không cần đặt publish directory.
3. Vào **Site configuration > Environment variables**, thêm:
   - `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` (chỉ anon key).
   - `NEXT_PUBLIC_SITE_URL` là tên miền thật (ví dụ `https://rzvael.vn`). Nếu bỏ trống, site dùng biến `URL` của Netlify.
   - Lưu ý: biến `NEXT_PUBLIC_*` được nhúng lúc build. Sau khi đổi giá trị, phải **Trigger deploy** lại.
4. Trong Supabase **Authentication > URL Configuration**, thêm `https://<tên-site>.netlify.app/auth/callback` (và tên miền riêng nếu có) vào Redirect URLs. Đặt Site URL là địa chỉ production.
5. Deploy. Các trang `/doanh-nghiep`, `/tinh-thanh/*` và hồ sơ doanh nghiệp được render sẵn và làm mới theo `revalidate`; middleware đăng nhập chạy trên Netlify Edge.

### Vercel / Node
`npm run build` rồi `npm start`, hoặc đưa lên Vercel. Nhớ thêm biến môi trường và địa chỉ production vào Redirect URLs của Supabase.

## Đăng nhập bằng Google (v4.7)

Đăng nhập Google chạy qua Supabase Auth (không dùng NextAuth). Các bước cấu hình, làm một lần:

1. **Google Cloud Console** → APIs & Services → OAuth consent screen: cấu hình màn hình đồng ý, thêm email hỗ trợ.
2. **Credentials** → Create credentials → OAuth client ID → loại **Web application**.
3. **Authorized redirect URIs**: thêm đúng một địa chỉ `https://<project-ref>.supabase.co/auth/v1/callback`.
   `project-ref` lấy trong URL Supabase. KHÔNG dùng địa chỉ của site ở đây.
4. Copy Client ID và Client secret, dán vào Supabase → **Authentication → Sign In / Providers → Google**, rồi bật lên.
5. Supabase → **Authentication → URL Configuration**:
   - Site URL: địa chỉ production, ví dụ `https://rzvael.vn`.
   - Redirect URLs: thêm `https://<tên-miền>/auth/callback` (và `http://localhost:3000/auth/callback` khi chạy local).

Luồng: nút "Tiếp tục với Google" → Google → Supabase → `/auth/callback` đổi code lấy phiên → quay về trang đang xem (`rz_next`) hoặc `/app`. Lỗi được đưa về `/login?error=...` và hiển thị đúng nguyên nhân.

Ghi chú về tài khoản:
- Hồ sơ được tạo tự động (trigger `handle_new_user`) với họ tên lấy từ Google. Chạy lại `supabase/schema.sql` (phần 15) để cập nhật trigger.
- Nếu một email đã đăng ký bằng mật khẩu rồi mới đăng nhập Google với cùng email, Supabase có thể gộp hai cách đăng nhập vào một tài khoản. Hãy thử trên dự án thật trước khi mở cho khách.

## Bảo mật và kiểm thử (v4.7)
- `next.config.mjs` gửi các header bảo mật. CSP hiện ở chế độ **Report-Only**: mở console trên các trang chính, xử lý cảnh báo, rồi đổi `Content-Security-Policy-Report-Only` thành `Content-Security-Policy`.
- Cảnh báo cấu hình hiện trong nhật ký build khi thiếu hoặc sai biến Supabase. Build không bị dừng.
- Test: `npm test` (không cần Supabase). Test nằm trong thư mục `tests/`.
