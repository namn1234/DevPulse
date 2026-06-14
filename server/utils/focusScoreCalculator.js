import Session from '../models/Session.js';
import Standup from '../models/Standup.js';
import Goal from '../models/Goal.js';
import FocusScore from '../models/FocusScore.js';

export const calculateDailyFocusScore = async (userId, dateStr) => {
  // dateStr is formatted YYYY-MM-DD
  
  // 1. Calculate Coding Hours Points (Max 40)
  // Let's find all sessions that started on this date.
  // To handle date correctly, we'll query for startTimes within the YYYY-MM-DD day range (UTC).
  const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
  const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

  const sessions = await Session.find({
    userId,
    startTime: { $gte: startOfDay, $lte: endOfDay },
  });

  const totalMinutes = sessions.reduce((sum, session) => sum + (session.durationMinutes || 0), 0);
  const totalHours = totalMinutes / 60;
  const codingHoursPoints = Math.min(40, Math.round(totalHours * 10));

  // 2. Sessions Completed Points (Max 20)
  const completedSessions = sessions.filter(session => session.endTime !== null);
  const sessionsCompletedPoints = Math.min(20, completedSessions.length * 10);

  // 3. Standup Submitted Points (Max 10)
  const standup = await Standup.findOne({ userId, date: dateStr });
  const standupSubmittedPoints = standup ? 10 : 0;

  // 4. Goals Progressed Points (Max 20)
  // Find goals where progress contains the target date with count > 0
  const goals = await Goal.find({
    userId,
    'progress.date': dateStr,
    'progress.count': { $gt: 0 },
  });
  const goalsProgressedPoints = Math.min(20, goals.length * 10);

  // 5. Mood Average Points (Max 10)
  let moodPoints = 5; // default if no sessions
  const sessionsWithMood = sessions.filter(s => s.mood_after && s.mood_after.score !== undefined);
  
  if (sessionsWithMood.length > 0) {
    const totalMoodScore = sessionsWithMood.reduce((sum, s) => sum + s.mood_after.score, 0);
    moodPoints = Math.round(totalMoodScore / sessionsWithMood.length);
  } else if (sessions.length > 0) {
    // Fallback to mood_before if session was not ended yet
    const totalMoodBefore = sessions.reduce((sum, s) => sum + (s.mood_before?.score || 5), 0);
    moodPoints = Math.round(totalMoodBefore / sessions.length);
  }
  // Ensure mood points are clamped between 0 and 10
  moodPoints = Math.max(0, Math.min(10, moodPoints));

  const totalScore = codingHoursPoints + sessionsCompletedPoints + standupSubmittedPoints + goalsProgressedPoints + moodPoints;

  const breakdown = {
    codingHours: codingHoursPoints,
    sessionsCompleted: sessionsCompletedPoints,
    standupSubmitted: standupSubmittedPoints,
    goalsProgressed: goalsProgressedPoints,
    moodAverage: moodPoints,
  };

  // Upsert FocusScore in DB
  const focusRecord = await FocusScore.findOneAndUpdate(
    { userId, date: dateStr },
    { score: totalScore, breakdown },
    { new: true, upsert: true }
  );

  return focusRecord;
};
