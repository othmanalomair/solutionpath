import { Router } from 'express';
import {
  getAllRoadmaps,
  getRoadmapById,
  createRoadmap,
  updateRoadmap,
  deleteRoadmap,
  addRoadmapItem,
  updateRoadmapItem,
  deleteRoadmapItem,
  addSolutionToUnitRoadmap,
} from '../controllers/roadmap.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Roadmap routes
router.get('/', getAllRoadmaps);
router.get('/:id', getRoadmapById);
router.post('/', createRoadmap);
router.put('/:id', updateRoadmap);
router.delete('/:id', deleteRoadmap);

// Roadmap item routes
router.post('/:roadmapId/items', addRoadmapItem);
router.put('/items/:itemId', updateRoadmapItem);
router.delete('/items/:itemId', deleteRoadmapItem);

// Quick add to unit roadmap
router.post('/units/add-solution', addSolutionToUnitRoadmap);

export default router;
