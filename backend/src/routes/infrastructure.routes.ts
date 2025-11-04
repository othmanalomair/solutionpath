import { Router } from 'express';
import {
  getAllInfrastructures,
  getInfrastructureById,
  createInfrastructure,
  updateInfrastructure,
  deleteInfrastructure,
} from '../controllers/infrastructure.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getAllInfrastructures);
router.get('/:id', getInfrastructureById);
router.post('/', createInfrastructure);
router.put('/:id', updateInfrastructure);
router.delete('/:id', deleteInfrastructure);

export default router;
