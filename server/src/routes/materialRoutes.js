import { Router } from 'express';
import { updateMaterial, deleteMaterial, toggleComplete } from '../controllers/materialController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();
router.use(protect);

router.put('/:id', authorize('teacher'), uploadSingle, updateMaterial);
router.delete('/:id', authorize('teacher'), deleteMaterial);
router.post('/:id/complete', authorize('student'), toggleComplete);

export default router;
