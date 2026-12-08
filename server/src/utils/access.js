import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import AppError from './AppError.js';

export const idOf = (ref) => String(ref?._id ?? ref);

export async function findCourseOr404(id) {
  const course = await Course.findById(id);
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  return course;
}

export function isOwner(course, user) {
  return idOf(course.teacher) === idOf(user._id);
}

// Giảng viên sở hữu khóa học hoặc admin
export function assertCanManage(course, user) {
  if (user.role === 'admin' || isOwner(course, user)) return;
  throw new AppError('Bạn không phải giảng viên của khóa học này', 403);
}

export async function isEnrolled(courseId, userId) {
  return !!(await Enrollment.exists({ course: courseId, student: userId }));
}

// Xem nội dung: admin, giảng viên của khóa, hoặc sinh viên đã ghi danh
export async function assertCanView(course, user) {
  if (user.role === 'admin' || isOwner(course, user)) return;
  if (user.role === 'student' && (await isEnrolled(course._id, user._id))) return;
  throw new AppError('Bạn cần ghi danh khóa học để xem nội dung này', 403);
}
