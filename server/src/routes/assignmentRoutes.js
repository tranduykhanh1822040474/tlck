import { Router } from 'express';
import {
  getAssignment,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  getSubmissions,
} from '../controllers/assignmentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();
router.use(protect);

router.get('/:id', getAssignment);
router.put('/:id', authorize('teacher'), updateAssignment);
router.delete('/:id', authorize('teacher'), deleteAssignment);
router.get('/:id/submissions', authorize('teacher', 'admin'), getSubmissions);
router.post('/:id/submissions', authorize('student'), uploadSingle, submitAssignment);

export default router;
