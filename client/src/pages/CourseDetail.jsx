import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from '../components/Spinner.jsx';
import MaterialContent from '../components/MaterialContent.jsx';
import SubmitModal from '../components/SubmitModal.jsx';
import { courseGradient } from '../components/CourseCard.jsx';
import { EmptyState, ProgressBar, ScoreBadge, StatusBadge } from '../components/ui.jsx';
import { TYPE_ICON, TYPE_LABEL, formatDate, isPast } from '../utils/format.js';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [tab, setTab] = useState('materials');
  const [openId, setOpenId] = useState(null);
  const [submitting, setSubmitting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const canView = course && (user.role === 'admin' || course.isOwner || course.isEnrolled);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/courses/${id}`);
      const c = res.data.course;
      setCourse(c);
      if (user.role === 'admin' || c.isOwner || c.isEnrolled) {
        const [m, a] = await Promise.all([api.get(`/courses/${id}/materials`), api.get(`/courses/${id}/assignments`)]);
        setMaterials(m.data.materials);
        setCompleted(m.data.completed);
        setAssignments(a.data.assignments);
        setOpenId((cur) => cur ?? m.data.materials[0]?._id ?? null);
      }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [id, user.role, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const enroll = async () => {
    setBusy(true);
    try {
      await api.post(`/courses/${id}/enroll`);
      toast.success('Ghi danh thành công!');
      await load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const unenroll = async () => {
    if (!window.confirm('Hủy ghi danh khóa học này? Tiến trình học sẽ bị xóa.')) return;
    setBusy(true);
    try {
      await api.delete(`/courses/${id}/enroll`);
      toast.info('Đã hủy ghi danh');
      setMaterials([]);
      setAssignments([]);
      await load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleComplete = async (materialId, done) => {
    try {
      const res = await api.post(`/materials/${materialId}/complete`, { completed: done });
      setCompleted(res.data.completed);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (loading) return <Spinner />;
  if (!course) return <EmptyState icon="❓" title="Không tìm thấy khóa học" />;

  const progress = materials.length ? Math.round((completed.length / materials.length) * 100) : 0;
  const isStudent = user.role === 'student';

  return (
    <div className="space-y-6">
      <div className={`overflow-hidden rounded-2xl bg-gradient-to-br ${courseGradient(course._id)} p-8 text-white shadow-sm`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge bg-white/20 text-white">{course.category?.name || 'Chưa phân loại'}</span>
          <StatusBadge status={course.status} />
        </div>
        <h1 className="mt-4 text-3xl font-bold">{course.title}</h1>
        <p className="mt-2 max-w-3xl text-white/85">{course.description}</p>
        <div className="mt-4 flex flex-wrap gap-5 text-sm text-white/90">
          <span>👨‍🏫 {course.teacher?.name}</span>
          <span>👥 {course.studentCount} sinh viên</span>
          <span>📚 {course.materialCount} bài học</span>
          <span>📝 {course.assignmentCount} bài tập</span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {isStudent && !course.isEnrolled && (
            <button className="btn bg-white text-indigo-700 hover:bg-indigo-50" disabled={busy || course.status !== 'open'} onClick={enroll}>
              {course.status === 'open' ? 'Ghi danh ngay' : 'Khóa học đã đóng ghi danh'}
            </button>
          )}
          {isStudent && course.isEnrolled && (
            <>
              <div className="w-64 rounded-lg bg-white/15 p-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span>Tiến trình học</span>
                  <span className="font-semibold">{progress}%</span>
                </div>
                <ProgressBar value={progress} className="bg-white/30" />
              </div>
              <button className="btn bg-white/15 text-white hover:bg-white/25" disabled={busy} onClick={unenroll}>
                Hủy ghi danh
              </button>
            </>
          )}
          {course.isOwner && (
            <Link to={`/teacher/courses/${course._id}`} className="btn bg-white text-indigo-700 hover:bg-indigo-50">
              ⚙ Quản lý khóa học
            </Link>
          )}
        </div>
      </div>

      {!canView ? (
        <EmptyState icon="🔒" title="Ghi danh để xem nội dung khóa học">
          Sau khi ghi danh, bạn có thể học bài, tải tài liệu và nộp bài tập.
        </EmptyState>
      ) : (
        <>
          <div className="flex gap-1 border-b border-slate-200">
            {[
              ['materials', `Nội dung (${materials.length})`],
              ['assignments', `Bài tập (${assignments.length})`],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${
                  tab === key ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'materials' &&
            (materials.length === 0 ? (
              <EmptyState icon="📚" title="Chưa có tài liệu nào" />
            ) : (
              <div className="space-y-3">
                {materials.map((m, idx) => {
                  const done = completed.includes(m._id);
                  const open = openId === m._id;
                  return (
                    <div key={m._id} className="card overflow-hidden">
                      <div className="flex items-center gap-3 p-4">
                        {isStudent && (
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={(e) => toggleComplete(m._id, e.target.checked)}
                            className="h-5 w-5 cursor-pointer accent-emerald-600"
                            title="Đánh dấu đã học"
                          />
                        )}
                        <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setOpenId(open ? null : m._id)}>
                          <span className="text-2xl">{TYPE_ICON[m.type]}</span>
                          <div className="min-w-0 flex-1">
                            <div className={`truncate font-medium ${done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                              {idx + 1}. {m.title}
                            </div>
                            <div className="text-xs text-slate-500">{TYPE_LABEL[m.type]}</div>
                          </div>
                          <span className="text-slate-400">{open ? '▲' : '▼'}</span>
                        </button>
                      </div>
                      {open && (
                        <div className="border-t border-slate-100 p-4">
                          <MaterialContent material={m} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

          {tab === 'assignments' &&
            (assignments.length === 0 ? (
              <EmptyState icon="📝" title="Chưa có bài tập nào" />
            ) : (
              <div className="space-y-3">
                {assignments.map((a) => (
                  <div key={a._id} className="card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-slate-800">{a.title}</h3>
                        <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{a.description}</p>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                          <span className={isPast(a.dueDate) ? 'text-rose-600' : ''}>⏰ Hạn nộp: {formatDate(a.dueDate, true)}</span>
                          <span>🎯 Điểm tối đa: {a.maxScore}</span>
                          {!isStudent && (
                            <span>
                              📥 {a.submittedCount} bài nộp · {a.gradedCount} đã chấm
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {isStudent && <ScoreBadge submission={a.mySubmission} maxScore={a.maxScore} />}
                        {isStudent && (a.mySubmission?.score === null || !a.mySubmission) && (
                          <button className="btn btn-primary btn-sm" onClick={() => setSubmitting(a)}>
                            {a.mySubmission ? 'Nộp lại' : 'Nộp bài'}
                          </button>
                        )}
                        {course.isOwner && (
                          <Link to={`/teacher/assignments/${a._id}`} className="btn btn-secondary btn-sm">
                            Chấm bài
                          </Link>
                        )}
                      </div>
                    </div>
                    {isStudent && a.mySubmission && (
                      <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
                        <div className="text-xs text-slate-500">Nộp lúc {formatDate(a.mySubmission.updatedAt, true)}</div>
                        {a.mySubmission.text && <div className="mt-1 whitespace-pre-line text-slate-700">{a.mySubmission.text}</div>}
                        {a.mySubmission.file && (
                          <a href={a.mySubmission.file.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-indigo-600 hover:underline">
                            📎 {a.mySubmission.file.originalName}
                          </a>
                        )}
                        {a.mySubmission.feedback && (
                          <div className="mt-2 rounded border-l-4 border-emerald-400 bg-emerald-50 px-3 py-2 text-emerald-800">
                            💬 Nhận xét: {a.mySubmission.feedback}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
        </>
      )}

      <SubmitModal
        assignment={submitting}
        onClose={() => setSubmitting(null)}
        onSubmitted={(sub) => {
          setAssignments((list) => list.map((a) => (a._id === submitting._id ? { ...a, mySubmission: sub } : a)));
          setSubmitting(null);
        }}
      />
    </div>
  );
}
