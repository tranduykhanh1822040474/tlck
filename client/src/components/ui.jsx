export function ProgressBar({ value = 0, className = '' }) {
  const color = value >= 100 ? 'bg-emerald-500' : value >= 50 ? 'bg-indigo-500' : 'bg-amber-500';
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}>
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

export function EmptyState({ icon = '📭', title, children }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 text-5xl">{icon}</div>
      <div className="font-semibold text-slate-700">{title}</div>
      {children && <div className="mt-2 text-sm text-slate-500">{children}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  return status === 'open' ? (
    <span className="badge bg-emerald-100 text-emerald-700">Đang mở</span>
  ) : (
    <span className="badge bg-slate-200 text-slate-600">Đã đóng</span>
  );
}

export function ScoreBadge({ submission, maxScore }) {
  if (!submission) return <span className="badge bg-slate-100 text-slate-500">Chưa nộp</span>;
  if (submission.score === null || submission.score === undefined) {
    return <span className="badge bg-amber-100 text-amber-700">Chờ chấm</span>;
  }
  return (
    <span className="badge bg-emerald-100 text-emerald-700">
      {submission.score}/{maxScore} điểm
    </span>
  );
}

export function StatCard({ label, value, icon, tone = 'indigo' }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    sky: 'bg-sky-50 text-sky-600',
  };
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${tones[tone]}`}>{icon}</div>
      <div>
        <div className="text-2xl font-bold text-slate-800">{value}</div>
        <div className="text-sm text-slate-500">{label}</div>
      </div>
    </div>
  );
}
