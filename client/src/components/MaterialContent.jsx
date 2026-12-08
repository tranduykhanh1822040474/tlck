import { formatSize, youtubeEmbed } from '../utils/format.js';

// Hiển thị nội dung một tài liệu theo loại
export default function MaterialContent({ material }) {
  if (material.type === 'pdf') {
    const f = material.file;
    if (!f) return <p className="text-sm text-slate-500">Chưa có file.</p>;
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-4">
        <span className="text-3xl">📄</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-slate-700">{f.originalName}</div>
          <div className="text-xs text-slate-500">{formatSize(f.size)}</div>
        </div>
        <a href={f.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
          Xem
        </a>
        <a href={f.url} download={f.originalName} className="btn btn-primary btn-sm">
          ⬇ Tải xuống
        </a>
      </div>
    );
  }

  if (material.type === 'video') {
    const embed = youtubeEmbed(material.url);
    return (
      <div className="space-y-2">
        {embed && (
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            <iframe
              src={embed}
              title={material.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        <a href={material.url} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline">
          🔗 {material.url}
        </a>
      </div>
    );
  }

  return <div className="whitespace-pre-line rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">{material.content}</div>;
}
