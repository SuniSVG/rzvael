import ConnectClient from '@/components/ConnectClient';

export const metadata = { title: 'Kết nối', robots: { index: false, follow: false } };

export default function ConnectPage() {
  return (
    <section>
      <h1>Kết nối</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Tìm quản lý và nhân sự để trao đổi hợp tác hoặc tuyển dụng. Chỉ khi lời mời được chấp nhận, hai bên mới được xem thông tin liên hệ của nhau.</p>
      <ConnectClient />
    </section>
  );
}
