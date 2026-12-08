import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import Modal from '../../components/Modal.jsx';
import { EmptyState } from '../../components/ui.jsx';

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openForm = (cat) => {
    setForm({ name: cat.name || '', description: cat.description || '' });
    setEditing(cat);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing._id) await api.put(`/categories/${editing._id}`, form);
      else await api.post('/categories', form);
      toast.success(editing._id ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Xóa danh mục "${cat.name}"?`)) return;
    try {
      await api.delete(`/categories/${cat._id}`);
      toast.success('Đã xóa danh mục');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Danh mục khóa học</h1>
          <p className="mt-1 text-slate-500">Phân loại các khóa học trên hệ thống.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openForm({})}>
          + Thêm danh mục
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : categories.length === 0 ? (
        <EmptyState icon="🗂️" title="Chưa có danh mục" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-800">{c.name}</h3>
                <span className="badge bg-indigo-50 text-indigo-700">{c.courseCount} khóa học</span>
              </div>
              <p className="mt-2 flex-1 text-sm text-slate-500">{c.description || 'Không có mô tả.'}</p>
              <div className="mt-4 flex gap-2">
                <button className="btn btn-secondary btn-sm" onClick={() => openForm(c)}>
                  Sửa
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} title={editing?._id ? 'Sửa danh mục' : 'Thêm danh mục'} onClose={() => setEditing(null)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Tên danh mục *</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Mô tả</label>
            <textarea className="input min-h-24" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Hủy
            </button>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
