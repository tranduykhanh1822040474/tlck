import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <div className="text-6xl font-bold text-indigo-600">404</div>
      <p className="mt-3 text-slate-500">Trang bạn tìm không tồn tại.</p>
      <Link to="/" className="btn btn-primary mt-6">
        Về trang chủ
      </Link>
    </div>
  );
}
