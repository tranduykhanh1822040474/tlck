import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { EmptyState, ScoreBadge, StatCard } from '../../components/ui.jsx';
import { formatDate } from '../../utils/format.js';

export default function MyGrades() {
  const toast = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/submissions/me')
      .then((res) => setSubmissions(res.data.submissions))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <Spinner />;

  const graded = submissions.filter((s) => s.score !== null);
  // Điểm trung bình quy về thang 10
  const avg = graded.length
    ? (graded.reduce((sum, s) => sum + (s.score / s.assignment.maxScore) * 10, 0) / graded.length).toFixed(1)
    : '—';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Điểm số của tôi</h1>
        <p className="mt-1 text-slate-500">Kết quả các bài tập đã nộp.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="📥" label="Bài đã nộp" value={submissions.length} />
        <StatCard icon="✅" label="Đã chấm" value={graded.length} tone="emerald" />
        <StatCard icon="⭐" label="Điểm TB (thang 10)" value={avg} tone="amber" />
      </div>

      {submissions.length === 0 ? (
        <EmptyState icon="📝" title="Bạn chưa nộp bài tập nào" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Bài tập</th>
                <th className="px-4 py-3">Khóa học</th>
                <th className="px-4 py-3">Ngày nộp</th>
                <th className="px-4 py-3">Điểm</th>
                <th className="px-4 py-3">Nhận xét</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{s.assignment.title}</td>
                  <td className="px-4 py-3">
                    <Link to={`/courses/${s.assignment.course?._id}`} className="text-indigo-600 hover:underline">
                      {s.assignment.course?.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(s.updatedAt, true)}</td>
                  <td className="px-4 py-3">
                    <ScoreBadge submission={s} maxScore={s.assignment.maxScore} />
                  </td>
                  <td className="max-w-xs px-4 py-3 text-slate-600">{s.feedback || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
