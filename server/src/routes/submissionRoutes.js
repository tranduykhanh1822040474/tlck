import { Router } from 'express';
import { getMySubmissions, gradeSubmission } from '../controllers/assignmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/me', authorize('student'), getMySubmissions);
router.patch('/:id/grade', authorize('teacher'), gradeSubmission);

export default router;
