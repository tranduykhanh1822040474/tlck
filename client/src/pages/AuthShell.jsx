export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-2 text-xl font-bold">
          <span className="text-3xl">🎓</span> Online Classroom
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Học tập mọi lúc, mọi nơi.</h2>
          <p className="mt-4 max-w-md text-indigo-100">
            Giảng viên tạo khóa học, đăng tài liệu và bài tập. Sinh viên ghi danh, học theo tiến trình và nộp bài trực tuyến.
          </p>
        </div>
        <div className="text-sm text-indigo-200">Đồ án MERN Stack · MongoDB · Express · React · Node.js</div>
      </div>
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
