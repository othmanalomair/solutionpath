import { Router } from 'express';
import {
  getAllSolutions,
  getSolutionById,
  createSolution,
  updateSolution,
  deleteSolution,
  addSolutionRelationship,
} from '../controllers/solution.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public routes (or authenticated based on requirements)
router.get('/', getAllSolutions);
router.get('/:id', getSolutionById);

// Admin-only routes
router.post('/', authenticate, authorize('ADMIN', 'MANAGER'), createSolution);
router.put('/:id', authenticate, authorize('ADMIN', 'MANAGER'), updateSolution);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteSolution);
router.post(
  '/relationships',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  addSolutionRelationship
);

export default router;
