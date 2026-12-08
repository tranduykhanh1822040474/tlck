export const ROLE_LABEL = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };

export const TYPE_LABEL = { pdf: 'Tài liệu', video: 'Video', reading: 'Bài đọc' };
export const TYPE_ICON = { pdf: '📄', video: '🎬', reading: '📖' };

export function formatDate(value, withTime = false) {
  if (!value) return '—';
  const d = new Date(value);
  return withTime
    ? d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
    : d.toLocaleDateString('vi-VN');
}

export function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// Chuyển link YouTube thành link nhúng (nếu có)
export function youtubeEmbed(url) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

// Giá trị cho <input type="datetime-local">
export function toLocalInput(value) {
  if (!value) return '';
  const d = new Date(value);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export const isPast = (value) => value && new Date(value) < new Date();
