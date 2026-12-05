// Trang client không export được metadata, nên đặt metadata ở layout của route này.
export const metadata = { title: 'Đặt lại mật khẩu', robots: { index: false, follow: false } };

export default function Layout({ children }) {
  return children;
}
