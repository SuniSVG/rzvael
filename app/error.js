'use client';

export default function Error({ reset }) {
  return (
    <main id="main" className="container center" style={{ padding: '90px 20px' }}>
      <h1>Đã có lỗi xảy ra</h1>
      <p className="muted">Vui lòng thử lại. Nếu lỗi tiếp diễn, hãy liên hệ chúng tôi.</p>
      <button className="primary" onClick={() => reset()}>Thử lại</button>
    </main>
  );
}
