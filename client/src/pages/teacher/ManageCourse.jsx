import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import CourseFormModal from '../../components/CourseFormModal.jsx';
import MaterialFormModal from '../../components/MaterialFormModal.jsx';
import AssignmentFormModal from '../../components/AssignmentFormModal.jsx';
import { EmptyState, ProgressBar, StatusBadge } from '../../components/ui.jsx';
import { TYPE_ICON, TYPE_LABEL, formatDate, isPast } from '../../utils/format.js';

export default function ManageCourse() {
  const { id } = useParams();
  const toast = useToast();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [tab, setTab] = useState('materials');
  const [loading, setLoading] = useState(true);
  const [editCourse, setEditCourse] = useState(null);
  const [editMaterial, setEditMaterial] = useState(null);
  const [editAssignment, setEditAssignment] = useState(null);

  const load = useCallback(async () => {
    try {
      const [c, m, a, s] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get(`/courses/${id}/materials`),
        api.get(`/courses/${id}/assignments`),
        api.get(`/courses/${id}/students`),
      ]);
      setCourse(c.data.course);
      setMaterials(m.data.materials);
      setAssignments(a.data.assignments);
      setStudents(s.data.students);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (url, label) => {
    if (!window.confirm(`Xóa ${label}?`)) return;
    try {
      await api.delete(url);
      toast.success(`Đã xóa ${label}`);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (loading) return <Spinner />;
  if (!course) return <EmptyState icon="❓" title="Không tìm thấy khóa học" />;

  const TABS = [
    ['materials', `📚 Tài liệu (${materials.length})`],
    ['assignments', `📝 Bài tập (${assignments.length})`],
    ['students', `👥 Sinh viên (${students.length})`],
  ];

  return (
    <div className="space-y-6">
      <Link to="/teacher/courses" className="text-sm text-indigo-600 hover:underline">
        ← Khóa học của tôi
      </Link>

      <div className="card flex flex-wrap items-start justify-between gap-4 p-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-indigo-50 text-indigo-700">{course.category?.name || 'Chưa phân loại'}</span>
            <StatusBadge status={course.status} />
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-800">{course.title}</h1>
          <p className="mt-1 text-slate-500">{course.description}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/courses/${course._id}`} className="btn btn-secondary">
            👁 Xem như sinh viên
          </Link>
          <button className="btn btn-primary" onClick={() => setEditCourse(course)}>
            Sửa thông tin
          </button>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium ${
              tab === key ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'materials' && (
        <section className="space-y-3">
          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={() => setEditMaterial({})}>
              + Thêm tài liệu
            </button>
          </div>
          {materials.length === 0 ? (
            <EmptyState icon="📚" title="Chưa có tài liệu">Thêm file PDF, link video hoặc bài đọc cho khóa học.</EmptyState>
          ) : (
            <div className="card divide-y divide-slate-100">
              {materials.map((m, idx) => (
                <div key={m._id} className="flex flex-wrap items-center gap-3 p-4">
                  <span className="text-2xl">{TYPE_ICON[m.type]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-slate-800">
                      {idx + 1}. {m.title}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {TYPE_LABEL[m.type]}
                      {m.type === 'pdf' && m.file && ` · ${m.file.originalName}`}
                      {m.type === 'video' && ` · ${m.url}`}
                    </div>
                  </div>
                  {m.type === 'pdf' && m.file && (
                    <a href={m.file.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                      Xem file
                    </a>
                  )}
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditMaterial(m)}>
                    Sửa
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(`/materials/${m._id}`, `tài liệu "${m.title}"`)}>
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'assignments' && (
        <section className="space-y-3">
          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={() => setEditAssignment({})}>
              + Tạo bài tập
            </button>
          </div>
          {assignments.length === 0 ? (
            <EmptyState icon="📝" title="Chưa có bài tập" />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Bài tập</th>
                    <th className="px-4 py-3">Hạn nộp</th>
                    <th className="px-4 py-3">Điểm tối đa</th>
                    <th className="px-4 py-3">Đã nộp</th>
                    <th className="px-4 py-3">Đã chấm</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">{a.title}</td>
                      <td className={`px-4 py-3 ${isPast(a.dueDate) ? 'text-rose-600' : 'text-slate-600'}`}>{formatDate(a.dueDate, true)}</td>
                      <td className="px-4 py-3">{a.maxScore}</td>
                      <td className="px-4 py-3">
                        {a.submittedCount}/{students.length}
                      </td>
                      <td className="px-4 py-3">
                        {a.gradedCount}/{a.submittedCount}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link to={`/teacher/assignments/${a._id}`} className="btn btn-success btn-sm">
                            Chấm bài
                          </Link>
                          <button className="btn btn-secondary btn-sm" onClick={() => setEditAssignment(a)}>
                            Sửa
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => remove(`/assignments/${a._id}`, `bài tập "${a.title}" và toàn bộ bài nộp`)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'students' &&
        (students.length === 0 ? (
          <EmptyState icon="👥" title="Chưa có sinh viên ghi danh" />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Sinh viên</th>
                  <th className="px-4 py-3">Ngày ghi danh</th>
                  <th className="w-56 px-4 py-3">Tiến trình</th>
                  <th className="px-4 py-3">Bài đã nộp</th>
                  <th className="px-4 py-3">Đã chấm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s, idx) => (
                  <tr key={s.enrollmentId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{s.student.name}</div>
                      <div className="text-xs text-slate-500">{s.student.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(s.enrolledAt)}</td>
                    <td className="px-4 py-3">
                      <div className="mb-1 text-xs text-slate-500">
                        {s.completed}/{s.totalMaterials} bài · {s.progress}%
                      </div>
                      <ProgressBar value={s.progress} />
                    </td>
                    <td className="px-4 py-3">
                      {s.submitted}/{s.totalAssignments}
                    </td>
                    <td className="px-4 py-3">{s.graded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      <CourseFormModal
        course={editCourse}
        onClose={() => setEditCourse(null)}
        onSaved={() => {
          setEditCourse(null);
          load();
        }}
      />
      <MaterialFormModal
        courseId={id}
        material={editMaterial}
        onClose={() => setEditMaterial(null)}
        onSaved={() => {
          setEditMaterial(null);
          load();
        }}
      />
      <AssignmentFormModal
        courseId={id}
        assignment={editAssignment}
        onClose={() => setEditAssignment(null)}
        onSaved={() => {
          setEditAssignment(null);
          load();
        }}
      />
    </div>
  );
}
