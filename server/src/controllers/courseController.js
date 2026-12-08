import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Material from '../models/Material.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import AppError from '../utils/AppError.js';
import { removeFile } from '../middleware/upload.js';
import { findCourseOr404, assertCanManage, isOwner, isEnrolled, idOf } from '../utils/access.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const POPULATE = [
  { path: 'teacher', select: 'name email' },
  { path: 'category', select: 'name' },
];

// Gắn số sinh viên / tài liệu / bài tập và trạng thái ghi danh của người xem
async function withStats(courses, user) {
  const ids = courses.map((c) => c._id);
  const [enrollCounts, materialCounts, assignmentCounts, myEnrollments] = await Promise.all([
    Enrollment.aggregate([{ $match: { course: { $in: ids } } }, { $group: { _id: '$course', n: { $sum: 1 } } }]),
    Material.aggregate([{ $match: { course: { $in: ids } } }, { $group: { _id: '$course', n: { $sum: 1 } } }]),
    Assignment.aggregate([{ $match: { course: { $in: ids } } }, { $group: { _id: '$course', n: { $sum: 1 } } }]),
    user.role === 'student' ? Enrollment.find({ student: user._id, course: { $in: ids } }).lean() : [],
  ]);
  const toMap = (arr) => Object.fromEntries(arr.map((x) => [String(x._id), x.n]));
  const e = toMap(enrollCounts);
  const m = toMap(materialCounts);
  const a = toMap(assignmentCounts);
  const mine = new Set(myEnrollments.map((x) => String(x.course)));
  return courses.map((c) => ({
    ...c,
    studentCount: e[String(c._id)] || 0,
    materialCount: m[String(c._id)] || 0,
    assignmentCount: a[String(c._id)] || 0,
    isEnrolled: mine.has(String(c._id)),
  }));
}

function buildFilter(query) {
  const filter = {};
  if (query.q) {
    const rx = new RegExp(escapeRegex(String(query.q)), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (query.category) filter.category = query.category;
  return filter;
}

// GET /api/courses  — danh sách lớp học đang mở
export async function getCourses(req, res) {
  const filter = { ...buildFilter(req.query), status: 'open' };
  const courses = await Course.find(filter).populate(POPULATE).sort({ createdAt: -1 }).lean();
  res.json({ success: true, courses: await withStats(courses, req.user) });
}

// GET /api/courses/mine  — khóa học của giảng viên đang đăng nhập
export async function getMyCourses(req, res) {
  const courses = await Course.find({ teacher: req.user._id }).populate(POPULATE).sort({ createdAt: -1 }).lean();
  res.json({ success: true, courses: await withStats(courses, req.user) });
}

// GET /api/courses/admin/all  — Admin xem toàn bộ khóa học
export async function getAllCourses(req, res) {
  const filter = buildFilter(req.query);
  if (req.query.status) filter.status = req.query.status;
  const courses = await Course.find(filter).populate(POPULATE).sort({ createdAt: -1 }).lean();
  res.json({ success: true, courses: await withStats(courses, req.user) });
}

// GET /api/courses/:id
export async function getCourse(req, res) {
  const course = await Course.findById(req.params.id).populate(POPULATE).lean();
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  const [withCounts] = await withStats([course], req.user);
  res.json({
    success: true,
    course: { ...withCounts, isOwner: idOf(course.teacher) === idOf(req.user._id) },
  });
}

// POST /api/courses
export async function createCourse(req, res) {
  const { title, description, category, status } = req.body;
  const course = await Course.create({
    title,
    description,
    category: category || null,
    status,
    teacher: req.user._id,
  });
  res.status(201).json({ success: true, course });
}

// PUT /api/courses/:id
export async function updateCourse(req, res) {
  const course = await findCourseOr404(req.params.id);
  assertCanManage(course, req.user);
  for (const key of ['title', 'description', 'status']) {
    if (req.body[key] !== undefined) course[key] = req.body[key];
  }
  if (req.body.category !== undefined) course.category = req.body.category || null;
  await course.save();
  res.json({ success: true, course });
}

// DELETE /api/courses/:id  — xóa khóa học và toàn bộ dữ liệu liên quan
export async function deleteCourse(req, res) {
  const course = await findCourseOr404(req.params.id);
  assertCanManage(course, req.user);

  const [materials, assignments] = await Promise.all([
    Material.find({ course: course._id }),
    Assignment.find({ course: course._id }),
  ]);
  const submissions = await Submission.find({ assignment: { $in: assignments.map((a) => a._id) } });
  [...materials, ...submissions].forEach((doc) => removeFile(doc.file));

  await Promise.all([
    Submission.deleteMany({ _id: { $in: submissions.map((s) => s._id) } }),
    Assignment.deleteMany({ course: course._id }),
    Material.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
  ]);
  await course.deleteOne();
  res.json({ success: true, message: 'Đã xóa khóa học' });
}

// POST /api/courses/:id/enroll
export async function enroll(req, res) {
  const course = await findCourseOr404(req.params.id);
  if (course.status !== 'open') throw new AppError('Khóa học đã đóng ghi danh', 400);
  if (await isEnrolled(course._id, req.user._id)) throw new AppError('Bạn đã ghi danh khóa học này', 409);
  const enrollment = await Enrollment.create({ course: course._id, student: req.user._id });
  res.status(201).json({ success: true, message: 'Ghi danh thành công', enrollment });
}

// DELETE /api/courses/:id/enroll
export async function unenroll(req, res) {
  const result = await Enrollment.findOneAndDelete({ course: req.params.id, student: req.user._id });
  if (!result) throw new AppError('Bạn chưa ghi danh khóa học này', 404);
  res.json({ success: true, message: 'Đã hủy ghi danh' });
}

// GET /api/courses/:id/students  — danh sách sinh viên + tiến trình + điểm
export async function getCourseStudents(req, res) {
  const course = await findCourseOr404(req.params.id);
  assertCanManage(course, req.user);

  const [enrollments, totalMaterials, assignments] = await Promise.all([
    Enrollment.find({ course: course._id }).populate('student', 'name email isLocked').sort({ createdAt: 1 }).lean(),
    Material.countDocuments({ course: course._id }),
    Assignment.find({ course: course._id }).select('_id maxScore').lean(),
  ]);
  const submissions = await Submission.find({ assignment: { $in: assignments.map((a) => a._id) } }).lean();

  const students = enrollments
    .filter((en) => en.student)
    .map((en) => {
      const mine = submissions.filter((s) => idOf(s.student) === idOf(en.student));
      const graded = mine.filter((s) => s.score !== null);
      return {
        enrollmentId: en._id,
        student: en.student,
        enrolledAt: en.createdAt,
        completed: en.completedMaterials.length,
        totalMaterials,
        progress: totalMaterials ? Math.round((en.completedMaterials.length / totalMaterials) * 100) : 0,
        submitted: mine.length,
        graded: graded.length,
        totalAssignments: assignments.length,
      };
    });

  res.json({ success: true, isOwner: isOwner(course, req.user), students });
}
