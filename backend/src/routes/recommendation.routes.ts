import { Router } from 'express';
import {
  getRecommendations,
  getRecommendationsBasedOnSelections,
  getComplementarySolutions,
  getUnitRecommendations,
} from '../controllers/recommendation.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Protected routes
router.get('/', authenticate, getRecommendations);
router.post('/based-on-selections', getRecommendationsBasedOnSelections);
router.get('/complementary/:solutionId', getComplementarySolutions);
router.get('/unit/:unitId', authenticate, getUnitRecommendations);

export default router;
