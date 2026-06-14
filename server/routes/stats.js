import express from 'express';
import {
  getDashboardStats,
  getInsights,
  getFocusScores,
} from '../controllers/statsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Protect all stats routes

router.get('/dashboard', getDashboardStats);
router.get('/insights', getInsights);
router.get('/focus-scores', getFocusScores);

export default router;
