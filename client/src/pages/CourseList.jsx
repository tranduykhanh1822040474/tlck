import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { EmptyState } from '../components/ui.jsx';

export default function CourseList() {
  const { user } = useAuth();
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get('/courses', { params: { q: q || undefined, category: category || undefined } })
        .then((res) => setCourses(res.data.courses))
        .catch((err) => toast.error(errMsg(err)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [q, category, toast]);

  const handleEnroll = async (course) => {
    setBusyId(course._id);
    try {
      await api.post(`/courses/${course._id}/enroll`);
      toast.success(`Đã ghi danh "${course.title}"`);
      setCourses((list) =>
        list.map((c) => (c._id === course._id ? { ...c, isEnrolled: true, studentCount: c.studentCount + 1 } : c))
      );
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="page-title">Lớp học đang mở</h1>
          <p className="mt-1 text-slate-500">Tìm và ghi danh vào các khóa học bạn quan tâm.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input className="input sm:w-72" placeholder="🔍 Tìm khóa học..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input sm:w-52" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : courses.length === 0 ? (
        <EmptyState icon="🔎" title="Không tìm thấy khóa học nào">Hãy thử từ khóa hoặc danh mục khác.</EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              footer={
                user.role === 'student' ? (
                  course.isEnrolled ? (
                    <Link to={`/courses/${course._id}`} className="btn btn-secondary w-full">
                      ✓ Đã ghi danh · Vào học
                    </Link>
                  ) : (
                    <button
                      className="btn btn-primary w-full"
                      disabled={busyId === course._id}
                      onClick={() => handleEnroll(course)}
                    >
                      {busyId === course._id ? 'Đang ghi danh...' : 'Ghi danh'}
                    </button>
                  )
                ) : (
                  <Link to={`/courses/${course._id}`} className="btn btn-secondary w-full">
                    Xem chi tiết
                  </Link>
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
