import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { StatCard } from '../../components/ui.jsx';

export default function AdminDashboard() {
  const toast = useToast();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api
      .get('/users/stats')
      .then((res) => setStats(res.data.stats))
      .catch((err) => toast.error(errMsg(err)));
  }, [toast]);

  if (!stats) return <Spinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Tổng quan hệ thống</h1>
        <p className="mt-1 text-slate-500">Số liệu người dùng và khóa học trên toàn hệ thống.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="🎒" label="Sinh viên" value={stats.students} />
        <StatCard icon="👨‍🏫" label="Giảng viên" value={stats.teachers} tone="sky" />
        <StatCard icon="🔒" label="Tài khoản bị khóa" value={stats.locked} tone="rose" />
        <StatCard icon="🛡️" label="Quản trị viên" value={stats.admins} tone="amber" />
        <StatCard icon="📚" label={`Khóa học (${stats.openCourses} đang mở)`} value={stats.courses} tone="emerald" />
        <StatCard icon="✍️" label="Lượt ghi danh" value={stats.enrollments} />
        <StatCard icon="📝" label="Bài tập" value={stats.assignments} tone="amber" />
        <StatCard icon="📥" label="Bài nộp" value={stats.submissions} tone="sky" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ['/admin/users', '👥 Quản lý người dùng', 'Tìm kiếm, khóa / mở khóa tài khoản.'],
          ['/admin/courses', '📚 Quản lý khóa học', 'Xem, đổi trạng thái, đổi danh mục hoặc xóa khóa học.'],
          ['/admin/categories', '🗂️ Danh mục khóa học', 'Thêm, sửa, xóa danh mục.'],
        ].map(([to, title, desc]) => (
          <Link key={to} to={to} className="card p-5 transition hover:border-indigo-300 hover:shadow-md">
            <div className="font-semibold text-slate-800">{title}</div>
            <div className="mt-1 text-sm text-slate-500">{desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
