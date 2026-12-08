import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errMsg } from '../api/client.js';
import AuthShell from './AuthShell.jsx';

const DEMO = [
  ['Admin', 'admin@classroom.com'],
  ['Giảng viên', 'teacher1@classroom.com'],
  ['Sinh viên', 'student1@classroom.com'],
];

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Xin chào, ${u.name}!`);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Đăng nhập" subtitle="Chào mừng bạn quay lại lớp học trực tuyến.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="ban@email.com"
          />
        </div>
        <div>
          <label className="label">Mật khẩu</label>
          <input
            className="input"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••"
          />
        </div>
        <button className="btn btn-primary w-full py-2.5" disabled={submitting}>
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-medium text-indigo-600 hover:underline">
          Đăng ký
        </Link>
      </p>

      <div className="mt-8 rounded-lg border border-dashed border-slate-300 p-4">
        <div className="mb-2 text-xs font-semibold uppercase text-slate-500">Tài khoản demo (mật khẩu 123456)</div>
        <div className="flex flex-wrap gap-2">
          {DEMO.map(([label, email]) => (
            <button
              key={email}
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setForm({ email, password: '123456' })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
