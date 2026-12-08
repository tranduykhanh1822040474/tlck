import { Router } from 'express';
import {
  getCourses,
  getMyCourses,
  getAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enroll,
  unenroll,
  getCourseStudents,
} from '../controllers/courseController.js';
import { getMaterials, createMaterial } from '../controllers/materialController.js';
import { getAssignments, createAssignment } from '../controllers/assignmentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();
router.use(protect);

router.get('/', getCourses);
router.get('/mine', authorize('teacher'), getMyCourses);
router.get('/admin/all', authorize('admin'), getAllCourses);
router.post('/', authorize('teacher'), createCourse);

router.get('/:id', getCourse);
router.put('/:id', authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', authorize('teacher', 'admin'), deleteCourse);

router.post('/:id/enroll', authorize('student'), enroll);
router.delete('/:id/enroll', authorize('student'), unenroll);
router.get('/:id/students', authorize('teacher', 'admin'), getCourseStudents);

router.get('/:id/materials', getMaterials);
router.post('/:id/materials', authorize('teacher'), uploadSingle, createMaterial);

router.get('/:id/assignments', getAssignments);
router.post('/:id/assignments', authorize('teacher'), createAssignment);

export default router;
