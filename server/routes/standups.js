import express from 'express';
import {
  createStandup,
  getStandups,
  updateStandup,
} from '../controllers/standupController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Protect all standup routes

router.get('/', getStandups);
router.post('/', createStandup);
router.patch('/:id', updateStandup);

export default router;
