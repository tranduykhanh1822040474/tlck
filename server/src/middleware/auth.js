import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// Xác thực: yêu cầu header "Authorization: Bearer <token>"
export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new AppError('Bạn chưa đăng nhập', 401));

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) return next(new AppError('Tài khoản không còn tồn tại', 401));
  if (user.isLocked) return next(new AppError('Tài khoản của bạn đã bị khóa', 403));

  req.user = user;
  next();
}

// Phân quyền theo vai trò
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Bạn không có quyền thực hiện thao tác này', 403));
    }
    next();
  };
}
