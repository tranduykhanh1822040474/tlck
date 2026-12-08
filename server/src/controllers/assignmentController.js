import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Course from '../models/Course.js';
import AppError from '../utils/AppError.js';
import { fileInfo, removeFile } from '../middleware/upload.js';
import { findCourseOr404, assertCanManage, assertCanView, isEnrolled } from '../utils/access.js';

async function findAssignmentOr404(id) {
  const assignment = await Assignment.findById(id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  return assignment;
}

// GET /api/courses/:id/assignments
export async function getAssignments(req, res) {
  const course = await findCourseOr404(req.params.id);
  await assertCanView(course, req.user);
  const assignments = await Assignment.find({ course: course._id }).sort({ dueDate: 1, createdAt: 1 }).lean();
  const ids = assignments.map((a) => a._id);

  if (req.user.role === 'student') {
    const mine = await Submission.find({ assignment: { $in: ids }, student: req.user._id }).lean();
    const map = Object.fromEntries(mine.map((s) => [String(s.assignment), s]));
    return res.json({
      success: true,
      assignments: assignments.map((a) => ({ ...a, mySubmission: map[String(a._id)] || null })),
    });
  }

  const counts = await Submission.aggregate([
    { $match: { assignment: { $in: ids } } },
    {
      $group: {
        _id: '$assignment',
        submitted: { $sum: 1 },
        graded: { $sum: { $cond: [{ $ne: ['$score', null] }, 1, 0] } },
      },
    },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c]));
  res.json({
    success: true,
    assignments: assignments.map((a) => ({
      ...a,
      submittedCount: map[String(a._id)]?.submitted || 0,
      gradedCount: map[String(a._id)]?.graded || 0,
    })),
  });
}

// POST /api/courses/:id/assignments
export async function createAssignment(req, res) {
  const course = await findCourseOr404(req.params.id);
  assertCanManage(course, req.user);
  const { title, description, dueDate, maxScore } = req.body;
  const assignment = await Assignment.create({
    course: course._id,
    title,
    description,
    dueDate: dueDate || undefined,
    maxScore: maxScore || 10,
  });
  res.status(201).json({ success: true, assignment });
}

// GET /api/assignments/:id
export async function getAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const course = await Course.findById(assignment.course).populate('teacher', 'name');
  await assertCanView(course, req.user);
  res.json({ success: true, assignment: { ...assignment.toObject(), course } });
}

// PUT /api/assignments/:id
export async function updateAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  assertCanManage(await findCourseOr404(assignment.course), req.user);
  for (const key of ['title', 'description', 'maxScore']) {
    if (req.body[key] !== undefined) assignment[key] = req.body[key];
  }
  if (req.body.dueDate !== undefined) assignment.dueDate = req.body.dueDate || undefined;
  await assignment.save();
  res.json({ success: true, assignment });
}

// DELETE /api/assignments/:id
export async function deleteAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  assertCanManage(await findCourseOr404(assignment.course), req.user);
  const submissions = await Submission.find({ assignment: assignment._id });
  submissions.forEach((s) => removeFile(s.file));
  await Submission.deleteMany({ assignment: assignment._id });
  await assignment.deleteOne();
  res.json({ success: true, message: 'Đã xóa bài tập' });
}

// POST /api/assignments/:id/submissions   (multipart: text và/hoặc file)
export async function submitAssignment(req, res) {
  try {
    const assignment = await findAssignmentOr404(req.params.id);
    if (!(await isEnrolled(assignment.course, req.user._id))) {
      throw new AppError('Bạn cần ghi danh khóa học để nộp bài', 403);
    }
    const text = (req.body.text || '').trim();
    if (!text && !req.file) throw new AppError('Vui lòng nhập nội dung hoặc đính kèm file', 400);

    let submission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });
    if (submission?.score !== null && submission?.score !== undefined) {
      throw new AppError('Bài đã được chấm điểm, không thể nộp lại', 400);
    }

    if (submission) {
      submission.text = text;
      if (req.file) {
        removeFile(submission.file);
        submission.file = fileInfo(req.file);
      }
      await submission.save();
    } else {
      submission = await Submission.create({
        assignment: assignment._id,
        student: req.user._id,
        text,
        file: fileInfo(req.file),
      });
    }
    res.status(201).json({ success: true, message: 'Nộp bài thành công', submission });
  } catch (err) {
    removeFile(fileInfo(req.file));
    throw err;
  }
}

// GET /api/assignments/:id/submissions  — giảng viên xem bài nộp
export async function getSubmissions(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  assertCanManage(await findCourseOr404(assignment.course), req.user);
  const submissions = await Submission.find({ assignment: assignment._id })
    .populate('student', 'name email')
    .sort({ createdAt: 1 });
  res.json({ success: true, assignment, submissions });
}

// PATCH /api/submissions/:id/grade   body: { score, feedback }
export async function gradeSubmission(req, res) {
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw new AppError('Không tìm thấy bài nộp', 404);
  const assignment = await findAssignmentOr404(submission.assignment);
  assertCanManage(await findCourseOr404(assignment.course), req.user);

  const score = Number(req.body.score);
  if (req.body.score === '' || req.body.score === undefined || Number.isNaN(score)) {
    throw new AppError('Vui lòng nhập điểm', 400);
  }
  if (score < 0 || score > assignment.maxScore) {
    throw new AppError(`Điểm phải từ 0 đến ${assignment.maxScore}`, 400);
  }
  submission.score = score;
  submission.feedback = req.body.feedback || '';
  submission.gradedAt = new Date();
  await submission.save();
  await submission.populate('student', 'name email');
  res.json({ success: true, message: 'Đã chấm điểm', submission });
}

// GET /api/submissions/me  — sinh viên xem điểm của mình
export async function getMySubmissions(req, res) {
  const submissions = await Submission.find({ student: req.user._id })
    .populate({ path: 'assignment', populate: { path: 'course', select: 'title' } })
    .sort({ updatedAt: -1 })
    .lean();
  res.json({ success: true, submissions: submissions.filter((s) => s.assignment) });
}
