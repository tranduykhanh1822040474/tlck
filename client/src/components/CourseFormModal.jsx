import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import Modal from './Modal.jsx';

const EMPTY = { title: '', description: '', category: '', status: 'open' };

// Tạo mới (course = {}) hoặc chỉnh sửa khóa học
export default function CourseFormModal({ course, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const isEdit = !!course?._id;

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!course) return;
    setForm({
      title: course.title || '',
      description: course.description || '',
      category: course.category?._id || course.category || '',
      status: course.status || 'open',
    });
  }, [course]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = isEdit ? await api.put(`/courses/${course._id}`, form) : await api.post('/courses', form);
      toast.success(isEdit ? 'Đã cập nhật khóa học' : 'Đã tạo khóa học');
      onSaved(res.data.course);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={!!course} title={isEdit ? 'Chỉnh sửa khóa học' : 'Tạo khóa học mới'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Tên khóa học *</label>
          <input className="input" required value={form.title} onChange={set('title')} />
        </div>
        <div>
          <label className="label">Mô tả</label>
          <textarea className="input min-h-28" value={form.description} onChange={set('description')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Danh mục</label>
            <select className="input" value={form.category} onChange={set('category')}>
              <option value="">— Chưa phân loại —</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Trạng thái</label>
            <select className="input" value={form.status} onChange={set('status')}>
              <option value="open">Đang mở ghi danh</option>
              <option value="closed">Đã đóng</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Hủy
          </button>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
