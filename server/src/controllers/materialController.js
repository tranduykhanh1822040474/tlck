import Material, { MATERIAL_TYPES } from '../models/Material.js';
import Enrollment from '../models/Enrollment.js';
import AppError from '../utils/AppError.js';
import { fileInfo, removeFile } from '../middleware/upload.js';
import { findCourseOr404, assertCanManage, assertCanView } from '../utils/access.js';

function validate({ type, url, content }, file, existing) {
  if (!MATERIAL_TYPES.includes(type)) throw new AppError('Loại tài liệu phải là pdf, video hoặc reading', 400);
  if (type === 'pdf' && !file && !existing?.file) throw new AppError('Vui lòng chọn file tài liệu', 400);
  if (type === 'video' && !url) throw new AppError('Vui lòng nhập link video', 400);
  if (type === 'reading' && !content) throw new AppError('Vui lòng nhập nội dung bài đọc', 400);
}

async function findMaterialForManage(id, user) {
  const material = await Material.findById(id);
  if (!material) throw new AppError('Không tìm thấy tài liệu', 404);
  const course = await findCourseOr404(material.course);
  assertCanManage(course, user);
  return material;
}

// GET /api/courses/:id/materials
export async function getMaterials(req, res) {
  const course = await findCourseOr404(req.params.id);
  await assertCanView(course, req.user);
  const materials = await Material.find({ course: course._id }).sort({ order: 1, createdAt: 1 });

  let completed = [];
  if (req.user.role === 'student') {
    const enrollment = await Enrollment.findOne({ course: course._id, student: req.user._id }).lean();
    completed = (enrollment?.completedMaterials || []).map(String);
  }
  res.json({ success: true, materials, completed });
}

// POST /api/courses/:id/materials   (multipart/form-data, field file)
export async function createMaterial(req, res) {
  try {
    const course = await findCourseOr404(req.params.id);
    assertCanManage(course, req.user);
    const { title, type, url, content, order } = req.body;
    validate({ type, url, content }, req.file);

    const count = await Material.countDocuments({ course: course._id });
    const material = await Material.create({
      course: course._id,
      title,
      type,
      url: type === 'video' ? url : undefined,
      content: type === 'reading' ? content : undefined,
      file: type === 'pdf' ? fileInfo(req.file) : undefined,
      order: order !== undefined && order !== '' ? Number(order) : count + 1,
    });
    res.status(201).json({ success: true, material });
  } catch (err) {
    removeFile(fileInfo(req.file)); // dọn file nếu tạo thất bại
    throw err;
  }
}

// PUT /api/materials/:id
export async function updateMaterial(req, res) {
  try {
    const material = await findMaterialForManage(req.params.id, req.user);
    const type = req.body.type || material.type;
    const url = req.body.url ?? material.url;
    const content = req.body.content ?? material.content;
    validate({ type, url, content }, req.file, type === material.type ? material : null);

    if (req.body.title !== undefined) material.title = req.body.title;
    if (req.body.order !== undefined && req.body.order !== '') material.order = Number(req.body.order);
    material.type = type;
    material.url = type === 'video' ? url : undefined;
    material.content = type === 'reading' ? content : undefined;
    if (type === 'pdf' && req.file) {
      removeFile(material.file);
      material.file = fileInfo(req.file);
    } else if (type !== 'pdf' && material.file) {
      removeFile(material.file);
      material.file = undefined;
    }
    await material.save();
    res.json({ success: true, material });
  } catch (err) {
    removeFile(fileInfo(req.file));
    throw err;
  }
}

// DELETE /api/materials/:id
export async function deleteMaterial(req, res) {
  const material = await findMaterialForManage(req.params.id, req.user);
  removeFile(material.file);
  await Enrollment.updateMany({ course: material.course }, { $pull: { completedMaterials: material._id } });
  await material.deleteOne();
  res.json({ success: true, message: 'Đã xóa tài liệu' });
}

// POST /api/materials/:id/complete   body: { completed: true|false }
export async function toggleComplete(req, res) {
  const material = await Material.findById(req.params.id);
  if (!material) throw new AppError('Không tìm thấy tài liệu', 404);
  const enrollment = await Enrollment.findOne({ course: material.course, student: req.user._id });
  if (!enrollment) throw new AppError('Bạn chưa ghi danh khóa học này', 403);

  const done = req.body.completed !== false;
  const update = done
    ? { $addToSet: { completedMaterials: material._id } }
    : { $pull: { completedMaterials: material._id } };
  const updated = await Enrollment.findByIdAndUpdate(enrollment._id, update, { returnDocument: 'after' });
  const total = await Material.countDocuments({ course: material.course });
  res.json({
    success: true,
    completed: updated.completedMaterials.map(String),
    progress: total ? Math.round((updated.completedMaterials.length / total) * 100) : 0,
  });
}
