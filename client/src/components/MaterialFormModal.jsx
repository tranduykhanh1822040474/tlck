import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import Modal from './Modal.jsx';

// Thêm / sửa tài liệu (PDF upload, link video, bài đọc)
export default function MaterialFormModal({ courseId, material, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ title: '', type: 'pdf', url: '', content: '', order: '' });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const isEdit = !!material?._id;

  useEffect(() => {
    if (!material) return;
    setForm({
      title: material.title || '',
      type: material.type || 'pdf',
      url: material.url || '',
      content: material.content || '',
      order: material.order ?? '',
    });
    setFile(null);
  }, [material]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('file', file);
    setSaving(true);
    try {
      if (isEdit) await api.put(`/materials/${material._id}`, fd);
      else await api.post(`/courses/${courseId}/materials`, fd);
      toast.success(isEdit ? 'Đã cập nhật tài liệu' : 'Đã thêm tài liệu');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={!!material} title={isEdit ? 'Sửa tài liệu' : 'Thêm tài liệu'} onClose={onClose} size="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-4 gap-3">
          <div className="col-span-3">
            <label className="label">Tiêu đề *</label>
            <input className="input" required value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label className="label">Thứ tự</label>
            <input className="input" type="number" min="0" value={form.order} onChange={set('order')} />
          </div>
        </div>
        <div>
          <label className="label">Loại tài liệu</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['pdf', '📄 File / PDF'],
              ['video', '🎬 Link video'],
              ['reading', '📖 Bài đọc'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm({ ...form, type: value })}
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                  form.type === value ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {form.type === 'pdf' && (
          <div>
            <label className="label">File tài liệu {isEdit && material.file ? '(để trống nếu giữ file cũ)' : '*'}</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.rar"
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-indigo-700"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
            {isEdit && material.file && <p className="mt-1 text-xs text-slate-500">File hiện tại: {material.file.originalName}</p>}
          </div>
        )}
        {form.type === 'video' && (
          <div>
            <label className="label">Link video (YouTube sẽ được nhúng trực tiếp) *</label>
            <input className="input" type="url" required value={form.url} onChange={set('url')} placeholder="https://www.youtube.com/watch?v=..." />
          </div>
        )}
        {form.type === 'reading' && (
          <div>
            <label className="label">Nội dung bài đọc *</label>
            <textarea className="input min-h-48" required value={form.content} onChange={set('content')} />
          </div>
        )}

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
