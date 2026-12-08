import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import Modal from './Modal.jsx';

// Sinh viên nộp bài: nhập text và/hoặc đính kèm file
export default function SubmitModal({ assignment, onClose, onSubmitted }) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setText(assignment?.mySubmission?.text || '');
    setFile(null);
  }, [assignment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return toast.error('Vui lòng nhập nội dung hoặc chọn file');
    const fd = new FormData();
    fd.append('text', text);
    if (file) fd.append('file', file);
    setSubmitting(true);
    try {
      const res = await api.post(`/assignments/${assignment._id}/submissions`, fd);
      toast.success('Nộp bài thành công');
      onSubmitted(res.data.submission);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={!!assignment} title={`Nộp bài: ${assignment?.title || ''}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Bài làm (văn bản)</label>
          <textarea className="input min-h-36" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập câu trả lời hoặc link GitHub..." />
        </div>
        <div>
          <label className="label">File đính kèm (PDF, Word, ZIP... tối đa 20MB)</label>
          <input
            type="file"
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-indigo-700"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
          {assignment?.mySubmission?.file && !file && (
            <p className="mt-1 text-xs text-slate-500">File đã nộp: {assignment.mySubmission.file.originalName} (chọn file mới để thay thế)</p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Hủy
          </button>
          <button className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Đang nộp...' : 'Nộp bài'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
