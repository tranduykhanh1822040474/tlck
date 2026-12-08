import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { courseGradient } from '../../components/CourseCard.jsx';
import { EmptyState, ProgressBar, StatCard } from '../../components/ui.jsx';
import { formatDate } from '../../utils/format.js';

export default function MyLearning() {
  const { user } = useAuth();
  const toast = useToast();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/enrollments/me')
      .then((res) => setEnrollments(res.data.enrollments))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <Spinner />;

  const finished = enrollments.filter((e) => e.totalMaterials > 0 && e.progress === 100).length;
  const avg = enrollments.length ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Xin chào, {user.name} 👋</h1>
        <p className="mt-1 text-slate-500">Theo dõi tiến trình các lớp học bạn đã ghi danh.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="📚" label="Lớp đã ghi danh" value={enrollments.length} />
        <StatCard icon="🏁" label="Lớp đã hoàn thành" value={finished} tone="emerald" />
        <StatCard icon="📈" label="Tiến trình trung bình" value={`${avg}%`} tone="amber" />
      </div>

      {enrollments.length === 0 ? (
        <EmptyState icon="🎒" title="Bạn chưa ghi danh lớp học nào">
          <Link to="/courses" className="btn btn-primary mt-3">
            Khám phá khóa học
          </Link>
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enrollments.map((e) => (
            <Link key={e._id} to={`/courses/${e.course._id}`} className="card flex overflow-hidden transition hover:shadow-md">
              <div className={`w-3 shrink-0 bg-gradient-to-b ${courseGradient(e.course._id)}`} />
              <div className="flex-1 p-5">
                <div className="text-xs text-slate-500">{e.course.category?.name || 'Chưa phân loại'}</div>
                <h3 className="mt-1 font-semibold text-slate-800">{e.course.title}</h3>
                <div className="mt-1 text-sm text-slate-500">👨‍🏫 {e.course.teacher?.name}</div>
                <div className="mt-4 flex justify-between text-xs text-slate-500">
                  <span>
                    Đã học {e.completed}/{e.totalMaterials} bài
                  </span>
                  <span className="font-semibold text-slate-700">{e.progress}%</span>
                </div>
                <ProgressBar value={e.progress} className="mt-1" />
                <div className="mt-3 text-xs text-slate-400">Ghi danh ngày {formatDate(e.enrolledAt)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
