import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { EmptyState } from '../../components/ui.jsx';
import { ROLE_LABEL, formatDate } from '../../utils/format.js';

const ROLE_STYLE = {
  admin: 'bg-amber-100 text-amber-700',
  teacher: 'bg-sky-100 text-sky-700',
  student: 'bg-indigo-100 text-indigo-700',
};

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ q: '', role: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .get('/users', { params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) })
        .then((res) => setUsers(res.data.users))
        .catch((err) => toast.error(errMsg(err)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [filters, toast]);

  const toggleLock = async (u) => {
    const action = u.isLocked ? 'Mở khóa' : 'Khóa';
    if (!window.confirm(`${action} tài khoản ${u.email}?`)) return;
    setBusyId(u._id);
    try {
      const res = await api.patch(`/users/${u._id}/lock`, { isLocked: !u.isLocked });
      toast.success(res.data.message);
      setUsers((list) => list.map((x) => (x._id === u._id ? res.data.user : x)));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusyId(null);
    }
  };

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Quản lý người dùng</h1>
        <p className="mt-1 text-slate-500">Khóa tài khoản để chặn người dùng đăng nhập và sử dụng hệ thống.</p>
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <input className="input" placeholder="🔍 Tìm theo tên hoặc email..." value={filters.q} onChange={set('q')} />
        <select className="input sm:w-48" value={filters.role} onChange={set('role')}>
          <option value="">Tất cả vai trò</option>
          <option value="student">Sinh viên</option>
          <option value="teacher">Giảng viên</option>
          <option value="admin">Quản trị viên</option>
        </select>
        <select className="input sm:w-48" value={filters.status} onChange={set('status')}>
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="locked">Đã khóa</option>
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : users.length === 0 ? (
        <EmptyState icon="👤" title="Không có người dùng phù hợp" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${ROLE_STYLE[u.role]}`}>{ROLE_LABEL[u.role]}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    {u.isLocked ? (
                      <span className="badge bg-rose-100 text-rose-700">🔒 Đã khóa</span>
                    ) : (
                      <span className="badge bg-emerald-100 text-emerald-700">Hoạt động</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'admin' && u._id !== me._id && (
                      <button
                        className={`btn btn-sm ${u.isLocked ? 'btn-success' : 'btn-danger'}`}
                        disabled={busyId === u._id}
                        onClick={() => toggleLock(u)}
                      >
                        {u.isLocked ? 'Mở khóa' : 'Khóa'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
