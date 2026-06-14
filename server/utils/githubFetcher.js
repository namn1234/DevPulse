// In-memory cache for GitHub stats
// Key: username, Value: { stats, timestamp }
const githubCache = new Map();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export const fetchGitHubStats = async (username) => {
  const normalizedUsername = username.trim().toLowerCase();

  // Check cache first
  const cached = githubCache.get(normalizedUsername);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return { ...cached.stats, fromCache: true };
  }

  const headers = {
    'User-Agent': 'DevPulse-App',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  try {
    // 1. Fetch User Profile
    const profileRes = await fetch(`https://api.github.com/users/${username}`, { headers });
    if (profileRes.status === 404) {
      throw new Error('GitHub user not found');
    }
    if (!profileRes.ok) {
      throw new Error(`GitHub API profile error: ${profileRes.statusText}`);
    }
    const profileData = await profileRes.json();

    // 2. Fetch User Repos (up to 100)
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, { headers });
    if (!reposRes.ok) {
      throw new Error(`GitHub API repos error: ${reposRes.statusText}`);
    }
    const repos = await reposRes.json();

    // Calculate stars and languages
    let totalStars = 0;
    const languagesMap = {};
    const repoList = [];

    repos.forEach((repo) => {
      totalStars += repo.stargazers_count || 0;
      if (repo.language) {
        languagesMap[repo.language] = (languagesMap[repo.language] || 0) + 1;
      }
      repoList.push({
        name: repo.name,
        stars: repo.stargazers_count,
        language: repo.language,
        description: repo.description,
        url: repo.html_url,
      });
    });

    // Sort repos by stars
    const topRepos = [...repoList]
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 3);

    // Sort languages by count
    const mostUsedLanguages = Object.entries(languagesMap)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));

    // 3. Fetch User Events for commit count in last 30 days
    const eventsRes = await fetch(`https://api.github.com/users/${username}/events?per_page=100`, { headers });
    let commitCount = 0;
    if (eventsRes.ok) {
      const events = await eventsRes.json();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      events.forEach((event) => {
        const eventDate = new Date(event.created_at);
        if (eventDate >= thirtyDaysAgo) {
          if (event.type === 'PushEvent' && event.payload && event.payload.commits) {
            commitCount += event.payload.commits.length;
          }
        }
      });
    }

    const stats = {
      username: profileData.login,
      avatarUrl: profileData.avatar_url,
      publicRepos: profileData.public_repos,
      totalStars,
      mostUsedLanguages,
      recentCommits: commitCount,
      topRepos,
      updatedAt: new Date(),
    };

    // Cache the result
    githubCache.set(normalizedUsername, {
      stats,
      timestamp: Date.now(),
    });

    return { ...stats, fromCache: false };
  } catch (error) {
    console.error('Error fetching GitHub stats:', error.message);
    throw error;
  }
};

// Expose clear cache utility for refreshing on demand
export const clearGitHubCache = (username) => {
  const normalizedUsername = username.trim().toLowerCase();
  githubCache.delete(normalizedUsername);
};
