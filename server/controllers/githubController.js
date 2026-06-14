import { fetchGitHubStats, clearGitHubCache } from '../utils/githubFetcher.js';

// Map to track manual refresh times per user
const lastManualRefresh = new Map();
const REFRESH_COOLDOWN = 60 * 60 * 1000; // 1 hour in milliseconds

export const getGitHubStats = async (req, res, next) => {
  const { username } = req.params;
  const { forceRefresh } = req.query;
  const userId = req.user._id.toString();

  try {
    if (forceRefresh === 'true') {
      const now = Date.now();
      const lastRefreshTime = lastManualRefresh.get(userId);

      if (lastRefreshTime && now - lastRefreshTime < REFRESH_COOLDOWN) {
        const remainingMinutes = Math.ceil((REFRESH_COOLDOWN - (now - lastRefreshTime)) / (60 * 1000));
        // Instead of hard erroring, retrieve cache and return 429-like warning details
        const stats = await fetchGitHubStats(username);
        return res.status(200).json({
          ...stats,
          rateLimited: true,
          message: `Manual refresh is rate-limited. Please wait ${remainingMinutes} minutes before refreshing again.`,
        });
      }

      // Clear cache and set new manual refresh time
      clearGitHubCache(username);
      lastManualRefresh.set(userId, now);
    }

    const stats = await fetchGitHubStats(username);
    res.json({
      ...stats,
      rateLimited: false,
    });
  } catch (error) {
    if (error.message === 'GitHub user not found') {
      res.status(404).json({ message: error.message });
    } else {
      next(error);
    }
  }
};
