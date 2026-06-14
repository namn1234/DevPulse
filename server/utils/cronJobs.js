import cron from 'node-cron';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { calculateDailyFocusScore } from './focusScoreCalculator.js';
import { getIO, getOnlineUsers } from '../socket/socketHandler.js';

export const initCronJobs = () => {
  // 1. Midnight Focus Score calculation: Runs at 00:05 daily
  cron.schedule('5 0 * * *', async () => {
    console.log('[CRON] Running daily Focus Score calculation...');
    try {
      const users = await User.find({});
      
      // Calculate yesterday's date string YYYY-MM-DD
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0];

      for (const user of users) {
        try {
          await calculateDailyFocusScore(user._id, dateStr);
          console.log(`[CRON] Focus Score calculated for user ${user.email} on ${dateStr}`);
        } catch (err) {
          console.error(`[CRON] Failed for user ${user.email}:`, err.message);
        }
      }
    } catch (error) {
      console.error('[CRON] Midnight Focus Score scheduler error:', error.message);
    }
  });

  // 2. 6 PM Daily Session Reminder: Runs at 18:00
  cron.schedule('0 18 * * *', async () => {
    console.log('[CRON] Checking 6 PM session reminders...');
    try {
      const io = getIO();
      if (!io) return;

      const onlineUsers = getOnlineUsers(); // Map of userId -> socketId
      const todayStr = new Date().toISOString().split('T')[0];
      const startOfDay = new Date(`${todayStr}T00:00:00.000Z`);

      for (const [userId, socketId] of onlineUsers.entries()) {
        // Check if user has any session today
        const sessionCount = await Session.countDocuments({
          userId,
          startTime: { $gte: startOfDay },
        });

        if (sessionCount === 0) {
          io.to(socketId).emit('notification', {
            type: 'reminder',
            message: "You haven't logged a session today! Stop by the Focus Room to log some hours.",
            title: 'Daily Reminder',
          });
          console.log(`[CRON] Sent 6 PM reminder to user ${userId}`);
        }
      }
    } catch (error) {
      console.error('[CRON] 6 PM Reminder scheduler error:', error.message);
    }
  });

  // 3. 9 PM Daily Streak Alert: Runs at 21:00
  cron.schedule('0 21 * * *', async () => {
    console.log('[CRON] Checking 9 PM streak alerts...');
    try {
      const io = getIO();
      if (!io) return;

      const onlineUsers = getOnlineUsers();
      const todayStr = new Date().toISOString().split('T')[0];
      const startOfDay = new Date(`${todayStr}T00:00:00.000Z`);

      for (const [userId, socketId] of onlineUsers.entries()) {
        // Check if user has any session today
        const sessionCount = await Session.countDocuments({
          userId,
          startTime: { $gte: startOfDay },
        });

        if (sessionCount === 0) {
          io.to(socketId).emit('notification', {
            type: 'warning',
            message: 'Streak at risk! Log a session before midnight to keep your streak alive.',
            title: 'Streak Alert',
          });
          console.log(`[CRON] Sent 9 PM streak alert to user ${userId}`);
        }
      }
    } catch (error) {
      console.error('[CRON] 9 PM Streak alert scheduler error:', error.message);
    }
  });

  console.log('[CRON] Cron scheduler initialized.');
};
