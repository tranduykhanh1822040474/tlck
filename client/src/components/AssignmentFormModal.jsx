import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { toLocalInput } from '../utils/format.js';
import Modal from './Modal.jsx';

export default function AssignmentFormModal({ courseId, assignment, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', maxScore: 10 });
  const [saving, setSaving] = useState(false);
  const isEdit = !!assignment?._id;

  useEffect(() => {
    if (!assignment) return;
    setForm({
      title: assignment.title || '',
      description: assignment.description || '',
      dueDate: toLocalInput(assignment.dueDate),
      maxScore: assignment.maxScore ?? 10,
    });
  }, [assignment]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      maxScore: Number(form.maxScore),
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : '',
    };
    setSaving(true);
    try {
      if (isEdit) await api.put(`/assignments/${assignment._id}`, payload);
      else await api.post(`/courses/${courseId}/assignments`, payload);
      toast.success(isEdit ? 'Đã cập nhật bài tập' : 'Đã tạo bài tập');
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={!!assignment} title={isEdit ? 'Sửa bài tập' : 'Tạo bài tập'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Tiêu đề *</label>
          <input className="input" required value={form.title} onChange={set('title')} />
        </div>
        <div>
          <label className="label">Yêu cầu / mô tả</label>
          <textarea className="input min-h-32" value={form.description} onChange={set('description')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Hạn nộp</label>
            <input className="input" type="datetime-local" value={form.dueDate} onChange={set('dueDate')} />
          </div>
          <div>
            <label className="label">Điểm tối đa</label>
            <input className="input" type="number" min="1" required value={form.maxScore} onChange={set('maxScore')} />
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
