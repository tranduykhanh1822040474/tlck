import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABEL } from '../utils/format.js';

const MENU = {
  student: [
    { to: '/courses', label: 'Khóa học' },
    { to: '/my-learning', label: 'Lớp của tôi' },
    { to: '/my-grades', label: 'Điểm số' },
  ],
  teacher: [
    { to: '/teacher/courses', label: 'Khóa học của tôi' },
    { to: '/courses', label: 'Tất cả lớp học' },
  ],
  admin: [
    { to: '/admin', label: 'Tổng quan', end: true },
    { to: '/admin/users', label: 'Người dùng' },
    { to: '/admin/courses', label: 'Khóa học' },
    { to: '/admin/categories', label: 'Danh mục' },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = MENU[user.role] || [];

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-bold text-indigo-700">
            <span className="text-2xl">🎓</span>
            <span className="hidden sm:inline">Online Classroom</span>
          </NavLink>

          <nav className="ml-4 hidden gap-1 md:flex">
            {items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.end} className={linkClass}>
                {it.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-slate-800">{user.name}</div>
              <div className="text-xs text-slate-500">{ROLE_LABEL[user.role]}</div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
              {user.name?.split(' ').pop()?.[0]?.toUpperCase()}
            </div>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm hidden sm:inline-flex">
              Đăng xuất
            </button>
            <button className="btn btn-secondary btn-sm md:hidden" onClick={() => setOpen((o) => !o)}>
              ☰
            </button>
          </div>
        </div>

        {open && (
          <nav className="flex flex-col gap-1 border-t border-slate-200 px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
            {items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.end} className={linkClass}>
                {it.label}
              </NavLink>
            ))}
            <button onClick={handleLogout} className="btn btn-secondary btn-sm mt-2">
              Đăng xuất
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
