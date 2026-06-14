import express from 'express';
import { getGitHubStats } from '../controllers/githubController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Protect GitHub route

router.get('/:username', getGitHubStats);

export default router;
