import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import API from '../api/api.js';
import { motion } from 'framer-motion';
import {
  Star,
  GitFork,
  Code,
  RefreshCw,
  GitCommit,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import GithubIcon from '../components/GithubIcon.jsx';
import toast from 'react-hot-toast';

export const GitHub = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [githubInput, setGithubInput] = useState(user?.githubUsername || '');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rateLimitInfo, setRateLimitInfo] = useState('');

  useEffect(() => {
    if (user?.githubUsername) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async (force = false) => {
    setLoading(true);
    setRateLimitInfo('');
    try {
      const url = `/github/${user.githubUsername}${force ? '?forceRefresh=true' : ''}`;
      const res = await API.get(url);
      setStats(res.data);
      if (res.data.rateLimited) {
        setRateLimitInfo(res.data.message);
      }
    } catch (err) {
      console.error('Failed to fetch github stats:', err);
      toast.error('Failed to load GitHub stats. Verify username is valid.');
    } finally {
      setLoading(false);
    }
  };

  const handleLinkUsername = async (e) => {
    e.preventDefault();
    if (!githubInput.trim()) return;

    try {
      const success = await updateProfile({ githubUsername: githubInput.trim() });
      if (success) {
        toast.success('GitHub account linked!');
      }
    } catch (err) {
      toast.error('Failed to link username');
    }
  };

  const handleManualRefresh = () => {
    fetchStats(true);
  };

  if (!user?.githubUsername) {
    return (
      <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 flex items-center justify-center select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-darkCard border border-slate-800 rounded-2xl p-8 shadow-xl text-center space-y-6"
        >
          <div className="w-14 h-14 rounded-full bg-slate-800/60 flex items-center justify-center mx-auto text-primaryCyan border border-slate-700/50">
            <GithubIcon className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-heading font-black tracking-wide">CONNECT PUBLIC GITHUB</h2>
            <p className="text-xs text-textMuted leading-relaxed max-w-xs mx-auto">
              DevPulse imports public stars, repo stats, language distributions, and commit graphs without requiring OAuth.
            </p>
          </div>

          <form onSubmit={handleLinkUsername} className="flex gap-2">
            <input
              type="text"
              required
              value={githubInput}
              onChange={(e) => setGithubInput(e.target.value)}
              placeholder="Enter GitHub Username"
              className="flex-1 px-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
            />
            <button
              type="submit"
              className="px-4.5 bg-primaryCyan text-darkBg font-heading font-bold text-xs rounded-xl flex items-center justify-center gap-1 hover:opacity-90 active:scale-95 transition-all"
            >
              LINK
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <GithubIcon className="w-7 h-7 text-primaryCyan" />
          <div>
            <h1 className="text-3xl font-heading font-black tracking-wide uppercase">GITHUB INTEGRATION</h1>
            <p className="text-textMuted text-sm mt-0.5">Public activity telemetry linked to @{user.githubUsername}.</p>
          </div>
        </div>
        <button
          disabled={loading}
          onClick={handleManualRefresh}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-850 hover:bg-slate-800 disabled:opacity-50 text-textPrimary border border-slate-800 font-heading font-bold rounded-xl text-xs outline-none transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-primaryCyan' : ''}`} />
          REFRESH TELEMETRY
        </button>
      </div>

      {rateLimitInfo && (
        <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-center gap-3 text-xs text-warningYellow font-heading font-semibold">
          <RefreshCw className="w-4 h-4 shrink-0" />
          {rateLimitInfo}
        </div>
      )}

      {loading && !stats ? (
        <div className="py-16 flex justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-primaryCyan animate-spin" />
        </div>
      ) : stats ? (
        <div className="space-y-6">
          {/* Public Profile statistics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Public Repositories', value: stats.publicRepos, icon: BookOpen, color: 'text-primaryCyan' },
              { label: 'Total Stars Accumulated', value: stats.totalStars, icon: Star, color: 'text-warningYellow' },
              { label: 'Commits (Last 30 Days)', value: stats.recentCommits, icon: GitCommit, color: 'text-successGreen' },
              { label: 'Cache telemetry status', value: stats.fromCache ? 'CACHED' : 'LIVE', icon: GithubIcon, color: stats.fromCache ? 'text-textMuted' : 'text-primaryCyan' },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider block">
                      {stat.label}
                    </span>
                    <div className="text-2xl font-mono font-black text-textPrimary">{stat.value}</div>
                  </div>
                  <Icon className={`w-5 h-5 shrink-0 ${stat.color}`} />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top 3 Repositories */}
            <div className="lg:col-span-2 bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-6">
              <h2 className="text-lg font-heading font-bold text-textPrimary">TOP STARRED REPOSITORIES</h2>
              <div className="space-y-3.5">
                {stats.topRepos?.length > 0 ? (
                  stats.topRepos.map((repo) => (
                    <div
                      key={repo.name}
                      className="p-4.5 bg-darkBg/50 border border-slate-850 rounded-xl hover:border-slate-800 transition-colors flex flex-col justify-between space-y-3"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-textPrimary text-sm truncate">{repo.name}</h3>
                          <p className="text-xs text-textMuted leading-relaxed line-clamp-1 mt-0.5">
                            {repo.description || 'No description.'}
                          </p>
                        </div>
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 bg-slate-850 hover:bg-slate-800 text-primaryCyan rounded-lg transition-colors shrink-0"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      <div className="flex gap-4 text-[10px] font-mono text-textMuted">
                        {repo.language && (
                          <span className="flex items-center gap-1.5">
                            <Code className="w-3.5 h-3.5 text-secondaryViolet" />
                            {repo.language}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-warningYellow fill-warningYellow/5" />
                          {repo.stars} stars
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-textMuted font-heading uppercase text-center py-6">No repositories found.</p>
                )}
              </div>
            </div>

            {/* Language distribution */}
            <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-6">
              <h2 className="text-lg font-heading font-bold text-textPrimary">GITHUB LANGUAGE BASE</h2>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {stats.mostUsedLanguages?.length > 0 ? (
                  stats.mostUsedLanguages.map((lang) => (
                    <div key={lang.name} className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-heading font-semibold">
                        <span className="text-textPrimary">{lang.name}</span>
                        <span className="text-textMuted font-mono">{lang.count} repos</span>
                      </div>
                      <div className="w-full h-2 bg-darkBg rounded-full overflow-hidden border border-slate-850">
                        <div
                          className="h-full bg-primaryCyan"
                          style={{
                            width: `${Math.min(100, (lang.count / stats.publicRepos) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-textMuted font-heading uppercase text-center py-6">No language stats available.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-16 text-center text-xs font-heading text-textMuted uppercase">
          Setup github telemetry in settings or connect account to trace public stars.
        </div>
      )}
    </div>
  );
};
export default GitHub;
