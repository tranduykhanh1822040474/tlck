import Category from '../models/Category.js';
import Course from '../models/Course.js';
import AppError from '../utils/AppError.js';

// GET /api/categories  (kèm số khóa học mỗi danh mục)
export async function getCategories(req, res) {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Course.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    categories: categories.map((c) => ({ ...c, courseCount: countMap[String(c._id)] || 0 })),
  });
}

// POST /api/categories
export async function createCategory(req, res) {
  const { name, description } = req.body;
  const category = await Category.create({ name, description });
  res.status(201).json({ success: true, category });
}

// PUT /api/categories/:id
export async function updateCategory(req, res) {
  const { name, description } = req.body;
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name, description },
    { returnDocument: 'after', runValidators: true }
  );
  if (!category) throw new AppError('Không tìm thấy danh mục', 404);
  res.json({ success: true, category });
}

// DELETE /api/categories/:id
export async function deleteCategory(req, res) {
  const inUse = await Course.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    throw new AppError(`Danh mục đang có ${inUse} khóa học, hãy chuyển các khóa học sang danh mục khác trước`, 409);
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Không tìm thấy danh mục', 404);
  res.json({ success: true, message: 'Đã xóa danh mục' });
}
