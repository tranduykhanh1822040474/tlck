import { Router } from 'express';
import { getUsers, setLock, getStats } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/', getUsers);
router.get('/stats', getStats);
router.patch('/:id/lock', setLock);

export default router;
