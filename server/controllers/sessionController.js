import Session from '../models/Session.js';
import { calculateDailyFocusScore } from '../utils/focusScoreCalculator.js';

export const startSession = async (req, res, next) => {
  const { projectId, language, type, mood_before, notes } = req.body;

  try {
    // Check if there's already an active (un-ended) session for this user
    const activeSession = await Session.findOne({
      userId: req.user._id,
      endTime: null,
    });

    if (activeSession) {
      return res.status(400).json({
        message: 'You already have an active coding session running',
        session: activeSession,
      });
    }

    const session = await Session.create({
      userId: req.user._id,
      projectId: projectId || null,
      language: language || 'Other',
      type: type || 'feature',
      mood_before: mood_before || { emoji: '😐', score: 5 },
      notes: notes || '',
      startTime: new Date(),
    });

    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
};

export const endSession = async (req, res, next) => {
  const { mood_after } = req.body;

  try {
    const session = await Session.findOne({
      _id: req.params.id,
      userId: req.user._id,
      endTime: null,
    });

    if (!session) {
      return res.status(404).json({ message: 'Active session not found' });
    }

    session.endTime = new Date();
    const diffMs = session.endTime - session.startTime;
    session.durationMinutes = Math.max(1, Math.round(diffMs / 60000)); // Minimum 1 minute
    
    if (mood_after) {
      session.mood_after = mood_after;
    }

    await session.save();

    // Trigger on-demand Focus Score calculation for today
    const localDateStr = new Date(session.startTime).toISOString().split('T')[0];
    await calculateDailyFocusScore(req.user._id, localDateStr);

    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const getSessions = async (req, res, next) => {
  const { projectId, startDate, endDate, page = 1, limit = 10 } = req.query;
  const query = { userId: req.user._id };

  if (projectId) {
    query.projectId = projectId;
  }

  if (startDate || endDate) {
    query.startTime = {};
    if (startDate) {
      query.startTime.$gte = new Date(startDate);
    }
    if (endDate) {
      query.startTime.$lte = new Date(endDate);
    }
  }

  try {
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const count = await Session.countDocuments(query);
    const sessions = await Session.find(query)
      .populate('projectId', 'name')
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      sessions,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalSessions: count,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Trigger on-demand Focus Score calculation for the session date
    const localDateStr = new Date(session.startTime).toISOString().split('T')[0];
    await calculateDailyFocusScore(req.user._id, localDateStr);

    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    next(error);
  }
};
