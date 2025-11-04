import { Router } from 'express';
import {
  getUnitsByPlant,
  getUnitById,
  createUnit,
  updateUnit,
  deleteUnit,
  addSolutionToUnit,
  removeSolutionFromUnit,
} from '../controllers/unit.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Unit routes
router.get('/plant/:plantId', getUnitsByPlant);
router.get('/:id', getUnitById);
router.post('/plant/:plantId', createUnit);
router.put('/:id', updateUnit);
router.delete('/:id', deleteUnit);

// Unit solution routes
router.post('/:unitId/solutions', addSolutionToUnit);
router.delete('/:unitId/solutions/:solutionId', removeSolutionFromUnit);

export default router;
