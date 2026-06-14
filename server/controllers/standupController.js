import Standup from '../models/Standup.js';
import { calculateDailyFocusScore } from '../utils/focusScoreCalculator.js';

export const createStandup = async (req, res, next) => {
  const { yesterday, today, blockers } = req.body;
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    // Check if user already submitted a standup today
    const existingStandup = await Standup.findOne({
      userId: req.user._id,
      date: todayStr,
    });

    if (existingStandup) {
      return res.status(400).json({
        message: 'Standup already submitted for today. You can edit it instead.',
        standup: existingStandup,
      });
    }

    const standup = await Standup.create({
      userId: req.user._id,
      yesterday,
      today,
      blockers: blockers || '',
      date: todayStr,
    });

    // Recalculate focus score for today
    await calculateDailyFocusScore(req.user._id, todayStr);

    res.status(201).json(standup);
  } catch (error) {
    next(error);
  }
};

export const getStandups = async (req, res, next) => {
  try {
    const standups = await Standup.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(standups);
  } catch (error) {
    next(error);
  }
};

export const updateStandup = async (req, res, next) => {
  const { yesterday, today, blockers } = req.body;

  try {
    const standup = await Standup.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!standup) {
      return res.status(404).json({ message: 'Standup not found' });
    }

    // Check if the standup was for today (only allow edits before midnight or same day)
    const todayStr = new Date().toISOString().split('T')[0];
    if (standup.date !== todayStr) {
      return res.status(403).json({
        message: 'You can only edit standups on the day they were created.',
      });
    }

    if (yesterday) standup.yesterday = yesterday;
    if (today) standup.today = today;
    if (blockers !== undefined) standup.blockers = blockers;

    await standup.save();

    // Recalculate focus score for today
    await calculateDailyFocusScore(req.user._id, standup.date);

    res.json(standup);
  } catch (error) {
    next(error);
  }
};
