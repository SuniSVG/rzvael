// Trang client không export được metadata, nên đặt metadata ở layout của route này.
export const metadata = { title: 'Đăng nhập', robots: { index: false, follow: false } };

export default function Layout({ children }) {
  return children;
}
