import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import CourseCard from '../../components/CourseCard.jsx';
import CourseFormModal from '../../components/CourseFormModal.jsx';
import { EmptyState, StatCard } from '../../components/ui.jsx';

export default function TeacherCourses() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    api
      .get('/courses/mine')
      .then((res) => setCourses(res.data.courses))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}"? Toàn bộ tài liệu, bài tập, bài nộp và ghi danh sẽ bị xóa.`)) return;
    try {
      await api.delete(`/courses/${course._id}`);
      toast.success('Đã xóa khóa học');
      setCourses((list) => list.filter((c) => c._id !== course._id));
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (loading) return <Spinner />;

  const totalStudents = courses.reduce((s, c) => s + c.studentCount, 0);
  const totalAssignments = courses.reduce((s, c) => s + c.assignmentCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Khóa học của tôi</h1>
          <p className="mt-1 text-slate-500">Tạo và quản lý lớp học, tài liệu và bài tập.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({})}>
          + Tạo khóa học
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="📚" label="Khóa học" value={courses.length} />
        <StatCard icon="👥" label="Lượt ghi danh" value={totalStudents} tone="emerald" />
        <StatCard icon="📝" label="Bài tập" value={totalAssignments} tone="amber" />
      </div>

      {courses.length === 0 ? (
        <EmptyState icon="🧑‍🏫" title="Bạn chưa có khóa học nào">
          Nhấn “Tạo khóa học” để bắt đầu.
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              to={`/teacher/courses/${course._id}`}
              footer={
                <div className="flex gap-2">
                  <Link to={`/teacher/courses/${course._id}`} className="btn btn-primary btn-sm flex-1">
                    Quản lý
                  </Link>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(course)}>
                    Sửa
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(course)}>
                    Xóa
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <CourseFormModal
        course={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    </div>
  );
}
