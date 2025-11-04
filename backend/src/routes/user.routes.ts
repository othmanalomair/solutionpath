import { Router } from 'express';
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateProfile,
  deleteUser,
  getPendingApprovals,
  handleApproval,
} from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// User profile routes
router.put('/profile', updateProfile);

// Approval routes
router.get('/approvals', getPendingApprovals);
router.put('/approvals/:id', handleApproval);

// Admin routes
router.post('/', authorize('ADMIN'), createUser);
router.get('/', authorize('ADMIN', 'MANAGER'), getAllUsers);
router.get('/:id', authorize('ADMIN', 'MANAGER'), getUserById);
router.put('/:id', authorize('ADMIN'), updateUser);
router.delete('/:id', authorize('ADMIN'), deleteUser);

export default router;
