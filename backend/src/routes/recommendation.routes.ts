import { Router } from 'express';
import {
  getRecommendations,
  getRecommendationsBasedOnSelections,
  getComplementarySolutions,
} from '../controllers/recommendation.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Protected routes
router.get('/', authenticate, getRecommendations);
router.post('/based-on-selections', getRecommendationsBasedOnSelections);
router.get('/complementary/:solutionId', getComplementarySolutions);

export default router;
