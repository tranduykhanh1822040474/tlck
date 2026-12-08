import Enrollment from '../models/Enrollment.js';
import Material from '../models/Material.js';

// GET /api/enrollments/me  — các khóa học sinh viên đã ghi danh + tiến trình
export async function getMyEnrollments(req, res) {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({
      path: 'course',
      populate: [
        { path: 'teacher', select: 'name' },
        { path: 'category', select: 'name' },
      ],
    })
    .sort({ updatedAt: -1 })
    .lean();

  const valid = enrollments.filter((e) => e.course);
  const counts = await Material.aggregate([
    { $match: { course: { $in: valid.map((e) => e.course._id) } } },
    { $group: { _id: '$course', n: { $sum: 1 } } },
  ]);
  const total = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));

  res.json({
    success: true,
    enrollments: valid.map((e) => {
      const t = total[String(e.course._id)] || 0;
      return {
        _id: e._id,
        course: e.course,
        enrolledAt: e.createdAt,
        completed: e.completedMaterials.length,
        totalMaterials: t,
        progress: t ? Math.round((e.completedMaterials.length / t) * 100) : 0,
      };
    }),
  });
}
