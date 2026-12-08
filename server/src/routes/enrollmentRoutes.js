import { Router } from 'express';
import { getMyEnrollments } from '../controllers/enrollmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/me', protect, authorize('student'), getMyEnrollments);

export default router;
