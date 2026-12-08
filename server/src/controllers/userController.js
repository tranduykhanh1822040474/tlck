import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import AppError from '../utils/AppError.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/users?role=&q=&status=
export async function getUsers(req, res) {
  const { role, q, status } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (status === 'locked') filter.isLocked = true;
  if (status === 'active') filter.isLocked = false;
  if (q) {
    const rx = new RegExp(escapeRegex(String(q)), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
}

// PATCH /api/users/:id/lock   body: { isLocked: true|false }
export async function setLock(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  if (String(user._id) === String(req.user._id)) {
    throw new AppError('Bạn không thể tự khóa tài khoản của mình', 400);
  }
  if (user.role === 'admin') throw new AppError('Không thể khóa tài khoản quản trị viên khác', 400);

  user.isLocked = typeof req.body.isLocked === 'boolean' ? req.body.isLocked : !user.isLocked;
  await user.save();
  res.json({
    success: true,
    message: user.isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
    user,
  });
}

// GET /api/users/stats  (thống kê cho trang tổng quan Admin)
export async function getStats(req, res) {
  const [byRole, locked, courses, openCourses, enrollments, assignments, submissions] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    User.countDocuments({ isLocked: true }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'open' }),
    Enrollment.countDocuments(),
    Assignment.countDocuments(),
    Submission.countDocuments(),
  ]);
  const roles = Object.fromEntries(byRole.map((r) => [r._id, r.count]));
  res.json({
    success: true,
    stats: {
      admins: roles.admin || 0,
      teachers: roles.teacher || 0,
      students: roles.student || 0,
      locked,
      courses,
      openCourses,
      enrollments,
      assignments,
      submissions,
    },
  });
}
