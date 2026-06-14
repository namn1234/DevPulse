import Session from '../models/Session.js';
import Project from '../models/Project.js';
import Goal from '../models/Goal.js';
import Standup from '../models/Standup.js';
import FocusScore from '../models/FocusScore.js';
import { calculateDailyFocusScore } from '../utils/focusScoreCalculator.js';

// Helper to calculate current coding streak
const getCodingStreak = async (userId) => {
  const sessions = await Session.find({ userId }).sort({ startTime: -1 });
  if (sessions.length === 0) return 0;

  // Extract unique date strings (YYYY-MM-DD)
  const sessionDates = new Set(
    sessions.map(s => new Date(s.startTime).toISOString().split('T')[0])
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let currentStreak = 0;
  let checkDate = new Date();

  // If we have sessions today, start checking from today.
  // Otherwise, if we had sessions yesterday, start checking from yesterday.
  // Else, streak is 0.
  if (sessionDates.has(todayStr)) {
    currentStreak = 1;
    checkDate = new Date(todayStr);
  } else if (sessionDates.has(yesterdayStr)) {
    currentStreak = 1;
    checkDate = new Date(yesterdayStr);
  } else {
    return 0;
  }

  // Iterate backward day-by-day
  while (true) {
    checkDate.setDate(checkDate.getDate() - 1);
    const dateStr = checkDate.toISOString().split('T')[0];
    if (sessionDates.has(dateStr)) {
      currentStreak++;
    } else {
      break;
    }
  }

  return currentStreak;
};

// Helper to calculate longest coding streak in a range
const getLongestCodingStreak = (sessions) => {
  if (sessions.length === 0) return 0;
  
  const dates = Array.from(
    new Set(sessions.map(s => new Date(s.startTime).toISOString().split('T')[0]))
  ).sort(); // chronological order

  let maxStreak = 0;
  let currentStreak = 0;
  let prevDate = null;

  dates.forEach((dateStr) => {
    const currentDate = new Date(dateStr);
    if (!prevDate) {
      currentStreak = 1;
    } else {
      const diffTime = Math.abs(currentDate - prevDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        currentStreak++;
      } else if (diffDays > 1) {
        if (currentStreak > maxStreak) maxStreak = currentStreak;
        currentStreak = 1;
      }
    }
    prevDate = currentDate;
  });

  return Math.max(maxStreak, currentStreak);
};

export const getDashboardStats = async (req, res, next) => {
  const userId = req.user._id;
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    // 1. Total Coding Hours This Week (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklySessions = await Session.find({
      userId,
      startTime: { $gte: sevenDaysAgo },
    });
    const weeklyMinutes = weeklySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    const weeklyHours = Math.round((weeklyMinutes / 60) * 10) / 10;

    // 2. Active Projects count
    const activeProjectsCount = await Project.countDocuments({
      userId,
      status: 'active',
    });

    // 3. Bugs Squashed This Month (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const projects = await Project.find({ userId });
    let bugsSquashedThisMonth = 0;
    projects.forEach((proj) => {
      proj.bugs.forEach((bug) => {
        if (bug.status === 'fixed' && bug.fixedAt && new Date(bug.fixedAt) >= thirtyDaysAgo) {
          bugsSquashedThisMonth++;
        }
      });
    });

    // 4. Current Streak
    const currentStreak = await getCodingStreak(userId);

    // 5. Heatmap Data (last 6 months of active coding minutes per day)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const heatmapSessions = await Session.find({
      userId,
      startTime: { $gte: sixMonthsAgo },
    });
    const heatmapMap = {};
    heatmapSessions.forEach((s) => {
      const dateKey = new Date(s.startTime).toISOString().split('T')[0];
      heatmapMap[dateKey] = (heatmapMap[dateKey] || 0) + (s.durationMinutes || 0);
    });
    const heatmapData = Object.entries(heatmapMap).map(([date, value]) => ({
      date,
      count: Math.round(value / 60 * 10) / 10, // display in hours
    }));

    // 6. Focus Score Trend (last 30 days)
    // Make sure today's score is calculated
    await calculateDailyFocusScore(userId, todayStr);
    
    const focusScores = await FocusScore.find({
      userId,
      date: { $gte: thirtyDaysAgo.toISOString().split('T')[0] },
    }).sort({ date: 1 });

    // 7. Language Breakdown (donut chart)
    const allSessions = await Session.find({ userId });
    const languageMap = {};
    allSessions.forEach((s) => {
      const lang = s.language || 'Other';
      languageMap[lang] = (languageMap[lang] || 0) + (s.durationMinutes || 0);
    });
    const languageData = Object.entries(languageMap).map(([name, value]) => ({
      name,
      value: Math.round((value / 60) * 10) / 10, // in hours
    }));

    // 8. Today's Standup Card
    const todayStandup = await Standup.findOne({ userId, date: todayStr });

    // 9. Active Goals widget (top 3 pinned goals)
    const goals = await Goal.find({ userId }).limit(3);
    const goalsWidget = goals.map((goal) => {
      const todayProgress = goal.progress.find(p => p.date === todayStr)?.count || 0;
      return {
        _id: goal._id,
        title: goal.title,
        type: goal.type,
        targetCount: goal.targetCount,
        unit: goal.unit,
        streak: goal.streak,
        todayProgress,
      };
    });

    // 10. Recent Sessions (last 5 sessions)
    const recentSessions = await Session.find({ userId })
      .populate('projectId', 'name')
      .sort({ startTime: -1 })
      .limit(5);

    res.json({
      stats: {
        weeklyHours,
        activeProjects: activeProjectsCount,
        bugsSquashed: bugsSquashedThisMonth,
        streak: currentStreak,
      },
      heatmap: heatmapData,
      focusTrend: focusScores.map(f => ({ date: f.date, score: f.score })),
      languages: languageData,
      todayStandup,
      goals: goalsWidget,
      recentSessions,
    });
  } catch (error) {
    next(error);
  }
};

export const getInsights = async (req, res, next) => {
  const userId = req.user._id;
  const { range = 'month' } = req.query;

  try {
    const boundaryDate = new Date();
    if (range === 'week') {
      boundaryDate.setDate(boundaryDate.getDate() - 7);
    } else if (range === 'month') {
      boundaryDate.setMonth(boundaryDate.getMonth() - 1);
    } else if (range === '3months') {
      boundaryDate.setMonth(boundaryDate.getMonth() - 3);
    } else {
      boundaryDate.setFullYear(2020); // All time
    }

    const sessions = await Session.find({
      userId,
      startTime: { $gte: boundaryDate },
    }).populate('projectId', 'name');

    // Total hours coded
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

    // Most productive day of week (bar chart: Mon-Sun)
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const daysHours = dayNames.map(name => ({ name, hours: 0 }));
    sessions.forEach((s) => {
      const dayIdx = new Date(s.startTime).getDay();
      daysHours[dayIdx].hours += (s.durationMinutes || 0) / 60;
    });
    const productiveDays = daysHours.map(d => ({ ...d, hours: Math.round(d.hours * 10) / 10 }));

    // Most productive hour of day (24hrs x 7days)
    // Represented as grid of [{ day: String, hour: Number, hours: Number }]
    const hourGrid = [];
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        hourGrid.push({ day: dayNames[day], hour, minutes: 0 });
      }
    }
    sessions.forEach((s) => {
      const date = new Date(s.startTime);
      const d = date.getDay();
      const h = date.getHours();
      const gridIdx = d * 24 + h;
      if (hourGrid[gridIdx]) {
        hourGrid[gridIdx].minutes += s.durationMinutes || 0;
      }
    });
    const productiveHours = hourGrid
      .filter(g => g.minutes > 0)
      .map(g => ({
        day: g.day,
        hour: g.hour,
        hours: Math.round((g.minutes / 60) * 10) / 10,
      }));

    // Top project by hours
    const projectHoursMap = {};
    sessions.forEach((s) => {
      const projName = s.projectId?.name || 'No Project';
      projectHoursMap[projName] = (projectHoursMap[projName] || 0) + (s.durationMinutes || 0);
    });
    let topProject = 'None';
    let topProjectHours = 0;
    Object.entries(projectHoursMap).forEach(([name, mins]) => {
      if (mins > topProjectHours) {
        topProject = name;
        topProjectHours = mins;
      }
    });
    topProjectHours = Math.round((topProjectHours / 60) * 10) / 10;

    // Most used language
    const langHoursMap = {};
    sessions.forEach((s) => {
      const lang = s.language || 'Other';
      langHoursMap[lang] = (langHoursMap[lang] || 0) + (s.durationMinutes || 0);
    });
    let topLanguage = 'None';
    let topLanguageHours = 0;
    Object.entries(langHoursMap).forEach(([lang, mins]) => {
      if (mins > topLanguageHours) {
        topLanguage = lang;
        topLanguageHours = mins;
      }
    });
    topLanguageHours = Math.round((topLanguageHours / 60) * 10) / 10;

    // Average mood before vs after
    const sessionsWithMood = sessions.filter(s => s.mood_after && s.mood_after.score !== undefined);
    let avgMoodBefore = 0;
    let avgMoodAfter = 0;
    if (sessionsWithMood.length > 0) {
      avgMoodBefore = sessionsWithMood.reduce((sum, s) => sum + s.mood_before.score, 0) / sessionsWithMood.length;
      avgMoodAfter = sessionsWithMood.reduce((sum, s) => sum + s.mood_after.score, 0) / sessionsWithMood.length;
    }

    // Focus Score Trend
    const focusScores = await FocusScore.find({
      userId,
      date: { $gte: boundaryDate.toISOString().split('T')[0] },
    }).sort({ date: 1 });
    const avgFocusScore = focusScores.length > 0
      ? Math.round(focusScores.reduce((sum, f) => sum + f.score, 0) / focusScores.length)
      : 0;

    // Longest streak
    const longestStreak = getLongestCodingStreak(sessions);

    // Bugs fixed rate
    const projectsList = await Project.find({ userId });
    let bugsOpened = 0;
    let bugsFixed = 0;
    projectsList.forEach((proj) => {
      proj.bugs.forEach((bug) => {
        const bugCreated = new Date(bug.createdAt || proj.createdAt);
        if (bugCreated >= boundaryDate) {
          bugsOpened++;
          if (bug.status === 'fixed' && bug.fixedAt && new Date(bug.fixedAt) >= boundaryDate) {
            bugsFixed++;
          }
        }
      });
    });

    res.json({
      range,
      totalHours,
      productiveDays,
      productiveHours, // heatmap data
      topProject: { name: topProject, hours: topProjectHours },
      topLanguage: { name: topLanguage, hours: topLanguageHours },
      moodCorrelation: {
        before: Math.round(avgMoodBefore * 10) / 10,
        after: Math.round(avgMoodAfter * 10) / 10,
      },
      focusScore: {
        average: avgFocusScore,
        trend: focusScores.map(f => ({ date: f.date, score: f.score })),
      },
      longestStreak,
      bugsRate: {
        opened: bugsOpened,
        fixed: bugsFixed,
        rate: bugsOpened > 0 ? Math.round((bugsFixed / bugsOpened) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getFocusScores = async (req, res, next) => {
  const userId = req.user._id;
  const { limit = 30 } = req.query;

  try {
    const scores = await FocusScore.find({ userId })
      .sort({ date: -1 })
      .limit(parseInt(limit));
    
    // Return chronological
    res.json(scores.reverse());
  } catch (error) {
    next(error);
  }
};
