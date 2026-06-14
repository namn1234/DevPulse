import express from 'express';
import {
  startSession,
  endSession,
  getSessions,
  deleteSession,
} from '../controllers/sessionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Protect all session routes

router.post('/start', startSession);
router.patch('/:id/end', endSession);
router.get('/', getSessions);
router.delete('/:id', deleteSession);

export default router;
