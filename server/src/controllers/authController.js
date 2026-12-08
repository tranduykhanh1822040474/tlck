import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, password, role } = req.body;
  // Chỉ cho tự đăng ký Student hoặc Teacher; Admin được tạo bằng seed
  const safeRole = role === 'teacher' ? 'teacher' : 'student';
  const user = await User.create({ name, email, password, role: safeRole });
  res.status(201).json({ success: true, token: signToken(user), user });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Vui lòng nhập email và mật khẩu', 400);

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Email hoặc mật khẩu không đúng', 401);
  }
  if (user.isLocked) throw new AppError('Tài khoản của bạn đã bị khóa', 403);

  res.json({ success: true, token: signToken(user), user });
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json({ success: true, user: req.user });
}
