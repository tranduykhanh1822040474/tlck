import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { EmptyState, ScoreBadge } from '../../components/ui.jsx';
import { formatDate } from '../../utils/format.js';

function GradeForm({ submission, maxScore, onGraded }) {
  const toast = useToast();
  const [score, setScore] = useState(submission.score ?? '');
  const [feedback, setFeedback] = useState(submission.feedback || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch(`/submissions/${submission._id}/grade`, { score, feedback });
      toast.success(`Đã chấm bài của ${submission.student?.name}`);
      onGraded(res.data.submission);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
      <div>
        <label className="label text-xs">Điểm (0–{maxScore})</label>
        <input
          className="input w-24"
          type="number"
          step="0.25"
          min="0"
          max={maxScore}
          required
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
      </div>
      <div className="min-w-48 flex-1">
        <label className="label text-xs">Nhận xét</label>
        <input className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Nhận xét cho sinh viên..." />
      </div>
      <button className="btn btn-success" disabled={saving}>
        {saving ? 'Đang lưu...' : submission.score === null ? 'Chấm điểm' : 'Cập nhật'}
      </button>
    </form>
  );
}

export default function GradeAssignment() {
  const { id } = useParams();
  const toast = useToast();
  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api
      .get(`/assignments/${id}/submissions`)
      .then((res) => {
        setAssignment(res.data.assignment);
        setSubmissions(res.data.submissions);
      })
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [id, toast]);

  if (loading) return <Spinner />;
  if (!assignment) return <EmptyState icon="❓" title="Không tìm thấy bài tập" />;

  const shown = submissions.filter((s) =>
    filter === 'all' ? true : filter === 'graded' ? s.score !== null : s.score === null
  );
  const isLate = (s) => assignment.dueDate && new Date(s.updatedAt) > new Date(assignment.dueDate);

  return (
    <div className="space-y-6">
      <Link to={`/teacher/courses/${assignment.course}`} className="text-sm text-indigo-600 hover:underline">
        ← Quay lại khóa học
      </Link>

      <div className="card p-6">
        <h1 className="text-2xl font-bold text-slate-800">{assignment.title}</h1>
        <p className="mt-2 whitespace-pre-line text-slate-600">{assignment.description}</p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
          <span>⏰ Hạn nộp: {formatDate(assignment.dueDate, true)}</span>
          <span>🎯 Điểm tối đa: {assignment.maxScore}</span>
          <span>
            📥 {submissions.length} bài nộp · {submissions.filter((s) => s.score !== null).length} đã chấm
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        {[
          ['all', 'Tất cả'],
          ['pending', 'Chờ chấm'],
          ['graded', 'Đã chấm'],
        ].map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)} className={`btn btn-sm ${filter === key ? 'btn-primary' : 'btn-secondary'}`}>
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon="📭" title="Không có bài nộp nào" />
      ) : (
        <div className="space-y-4">
          {shown.map((s) => (
            <div key={s._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-800">{s.student?.name}</div>
                  <div className="text-xs text-slate-500">
                    {s.student?.email} · Nộp lúc {formatDate(s.updatedAt, true)}
                    {isLate(s) && <span className="ml-2 badge bg-rose-100 text-rose-700">Nộp trễ</span>}
                  </div>
                </div>
                <ScoreBadge submission={s} maxScore={assignment.maxScore} />
              </div>

              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                {s.text ? <div className="whitespace-pre-line text-slate-700">{s.text}</div> : <div className="text-slate-400">(Không có nội dung văn bản)</div>}
                {s.file && (
                  <a href={s.file.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-indigo-600 hover:underline">
                    📎 {s.file.originalName}
                  </a>
                )}
              </div>

              <div className="mt-4">
                <GradeForm
                  submission={s}
                  maxScore={assignment.maxScore}
                  onGraded={(updated) => setSubmissions((list) => list.map((x) => (x._id === updated._id ? updated : x)))}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
