import { Link } from 'react-router-dom';
import { StatusBadge } from './ui.jsx';

const GRADIENTS = [
  'from-indigo-500 to-violet-600',
  'from-sky-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
];

export function courseGradient(id = '') {
  const n = [...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0);
  return GRADIENTS[n % GRADIENTS.length];
}

export default function CourseCard({ course, to, footer }) {
  return (
    <div className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={to || `/courses/${course._id}`} className={`block bg-gradient-to-br ${courseGradient(course._id)} p-5 text-white`}>
        <div className="flex items-start justify-between gap-2">
          <span className="badge bg-white/20 text-white">{course.category?.name || 'Chưa phân loại'}</span>
          <StatusBadge status={course.status} />
        </div>
        <h3 className="mt-4 line-clamp-2 min-h-14 text-lg font-semibold">{course.title}</h3>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-2 text-sm text-slate-500">{course.description || 'Chưa có mô tả.'}</p>
        <div className="mt-3 text-sm text-slate-600">👨‍🏫 {course.teacher?.name}</div>
        <div className="mt-3 flex gap-4 text-xs text-slate-500">
          <span>👥 {course.studentCount ?? 0} sinh viên</span>
          <span>📚 {course.materialCount ?? 0} bài</span>
          <span>📝 {course.assignmentCount ?? 0} bài tập</span>
        </div>
        {footer && <div className="mt-auto pt-4">{footer}</div>}
      </div>
    </div>
  );
}
