import { Router } from 'express';
import {
  createSubmission,
  getMySubmissions,
  getAllSubmissions,
  getSubmissionById,
  updateSubmission,
  deleteSubmission,
} from '../controllers/submission.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes - no auth needed (for Heber admin access)
router.get('/', getAllSubmissions);
router.get('/:id', getSubmissionById);
router.put('/:id', updateSubmission);
router.delete('/:id', deleteSubmission);

// Protected routes - need JWT token
router.post('/', createSubmission);
router.get('/my', authenticate, getMySubmissions);

export default router;