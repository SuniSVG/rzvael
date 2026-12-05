import TrackDashboard from '@/components/TrackDashboard';

export const metadata = { title: 'Theo dõi', robots: { index: false, follow: false } };

export default function TrackPage() {
  return (
    <section>
      <h1>Theo dõi</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Biến động của doanh nghiệp bạn theo dõi, cùng danh sách doanh nghiệp và cá nhân. Chỉ bạn nhìn thấy.</p>
      <TrackDashboard />
    </section>
  );
}
