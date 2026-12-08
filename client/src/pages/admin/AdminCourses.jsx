import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import CourseFormModal from '../../components/CourseFormModal.jsx';
import { EmptyState, StatusBadge } from '../../components/ui.jsx';
import { formatDate } from '../../utils/format.js';

export default function AdminCourses() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ q: '', category: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    api
      .get('/courses/admin/all', { params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) })
      .then((res) => setCourses(res.data.courses))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [filters, toast]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const handleDelete = async (c) => {
    if (!window.confirm(`Xóa khóa học "${c.title}" cùng toàn bộ dữ liệu liên quan?`)) return;
    try {
      await api.delete(`/courses/${c._id}`);
      toast.success('Đã xóa khóa học');
      setCourses((list) => list.filter((x) => x._id !== c._id));
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Quản lý khóa học</h1>
        <p className="mt-1 text-slate-500">Toàn bộ khóa học trên hệ thống.</p>
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <input className="input" placeholder="🔍 Tìm khóa học..." value={filters.q} onChange={set('q')} />
        <select className="input sm:w-52" value={filters.category} onChange={set('category')}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select className="input sm:w-44" value={filters.status} onChange={set('status')}>
          <option value="">Tất cả trạng thái</option>
          <option value="open">Đang mở</option>
          <option value="closed">Đã đóng</option>
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : courses.length === 0 ? (
        <EmptyState icon="📚" title="Không có khóa học phù hợp" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Khóa học</th>
                <th className="px-4 py-3">Giảng viên</th>
                <th className="px-4 py-3">Danh mục</th>
                <th className="px-4 py-3">Sinh viên</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link to={`/courses/${c._id}`} className="font-medium text-slate-800 hover:text-indigo-600">
                      {c.title}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {c.materialCount} tài liệu · {c.assignmentCount} bài tập
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c.teacher?.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.category?.name || '—'}</td>
                  <td className="px-4 py-3">{c.studentCount}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(c.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditing(c)}>
                        Sửa
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>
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
