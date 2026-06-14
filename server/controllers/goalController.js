import Goal from '../models/Goal.js';
import { calculateDailyFocusScore } from '../utils/focusScoreCalculator.js';

// Helper to calculate streak based on daily target achievement
const calculateGoalStreak = (progressList, targetCount) => {
  const completedDates = progressList
    .filter((p) => p.count >= targetCount)
    .map((p) => p.date)
    .sort((a, b) => b.localeCompare(a.date)); // descending order (newest first)

  if (completedDates.length === 0) return 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const mostRecent = completedDates[0];
  // If the last completion was before yesterday, the streak is broken (0)
  if (mostRecent !== todayStr && mostRecent !== yesterdayStr) {
    return 0;
  }

  let streak = 1;
  let currentDateStr = mostRecent;

  for (let i = 1; i < completedDates.length; i++) {
    const expectedPrevDate = new Date(currentDateStr);
    expectedPrevDate.setDate(expectedPrevDate.getDate() - 1);
    const expectedPrevDateStr = expectedPrevDate.toISOString().split('T')[0];

    if (completedDates[i] === expectedPrevDateStr) {
      streak++;
      currentDateStr = expectedPrevDateStr;
    } else {
      break; // Gap detected in consecutive days
    }
  }

  return streak;
};

export const createGoal = async (req, res, next) => {
  const { title, type, targetCount, unit } = req.body;

  try {
    const goal = await Goal.create({
      userId: req.user._id,
      title,
      type,
      targetCount: targetCount || 1,
      unit: unit || 'hours',
      progress: [],
      streak: 0,
    });

    res.status(201).json(goal);
  } catch (error) {
    next(error);
  }
};

export const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (error) {
    next(error);
  }
};

export const updateGoalProgress = async (req, res, next) => {
  const { date, count } = req.body; // count is the progress value on that date

  if (!date) {
    return res.status(400).json({ message: 'Date (YYYY-MM-DD) is required' });
  }

  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    // Find progress entry for the date or create it
    const progressEntry = goal.progress.find((p) => p.date === date);

    if (progressEntry) {
      progressEntry.count = count;
    } else {
      goal.progress.push({ date, count });
    }

    // Recalculate streak
    goal.streak = calculateGoalStreak(goal.progress, goal.targetCount);

    await goal.save();

    // Trigger on-demand Focus Score calculation for that day YYYY-MM-DD
    await calculateDailyFocusScore(req.user._id, date);

    res.json(goal);
  } catch (error) {
    next(error);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    next(error);
  }
};
