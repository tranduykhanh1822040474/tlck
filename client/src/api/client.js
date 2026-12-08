import axios from 'axios';

export const TOKEN_KEY = 'oc_token';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    // Token hết hạn / tài khoản bị khóa -> báo cho AuthContext đăng xuất
    if ((status === 401 || status === 403) && /đăng nhập|bị khóa|không còn tồn tại/i.test(err.response?.data?.message || '')) {
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err) => err?.response?.data?.message || err?.message || 'Đã có lỗi xảy ra';

export default api;
