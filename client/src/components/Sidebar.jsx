import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Timer,
  FolderGit2,
  Target,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import GithubIcon from './GithubIcon.jsx';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/sessions', label: 'Sessions', icon: Timer },
  { path: '/projects', label: 'Projects', icon: FolderGit2 },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/standups', label: 'Standups', icon: FileText },
  { path: '/insights', label: 'Insights', icon: BarChart3 },
  { path: '/github', label: 'GitHub', icon: GithubIcon },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isExpanded ? 240 : 72 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
        className="hidden md:flex flex-col h-screen bg-darkCard border-r border-slate-800 text-textPrimary select-none sticky top-0 left-0 z-40 overflow-hidden"
      >
        {/* Logo Section */}
        <div className="flex items-center gap-3.5 h-16 px-4.5 border-b border-slate-800 overflow-hidden shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primaryCyan to-secondaryViolet flex items-center justify-center shrink-0">
            <span className="text-darkBg font-heading font-black text-lg">DP</span>
          </div>
          <AnimatePresence>
            {isExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-heading font-bold text-base tracking-wide bg-gradient-to-r from-primaryCyan to-secondaryViolet bg-clip-text text-transparent"
              >
                DEVPULSE
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-4 px-2 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-4 py-2.5 px-3 rounded-xl transition-all outline-none font-heading relative group ${
                    isActive
                      ? 'bg-slate-800/60 text-primaryCyan border-l-2 border-primaryCyan'
                      : 'hover:bg-slate-800/40 text-textMuted hover:text-textPrimary'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0 stroke-[2]" />
                <AnimatePresence>
                  {isExpanded && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Collapsed Tooltip */}
                {!isExpanded && (
                  <div className="absolute left-16 bg-slate-900 border border-slate-800 text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-md font-heading font-semibold text-primaryCyan">
                    {item.label}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Profile / Logout section */}
        <div className="p-3 border-t border-slate-800 flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-3.5 px-2 py-1.5 overflow-hidden">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt="Avatar"
                className="w-7.5 h-7.5 rounded-full object-cover shrink-0 border border-slate-700"
              />
            ) : (
              <div className="w-7.5 h-7.5 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 text-primaryCyan font-heading text-xs font-bold uppercase">
                {user?.name?.[0] || 'U'}
              </div>
            )}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col min-w-0"
                >
                  <span className="text-xs font-semibold text-textPrimary truncate">{user?.name}</span>
                  <span className="text-[10px] text-textMuted truncate">@{user?.username}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-4 py-2.5 px-3 rounded-xl hover:bg-red-500/10 text-textMuted hover:text-errorRed transition-all outline-none font-heading relative group"
          >
            <LogOut className="w-5 h-5 shrink-0 stroke-[2]" />
            <AnimatePresence>
              {isExpanded && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm font-medium whitespace-nowrap"
                >
                  Log Out
                </motion.span>
              )}
            </AnimatePresence>
            {!isExpanded && (
              <div className="absolute left-16 bg-slate-900 border border-slate-800 text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-md font-heading font-semibold text-errorRed">
                Log Out
              </div>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-darkCard border-t border-slate-800 flex items-center justify-around z-40 px-2 pb-safe">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 w-12 h-12 rounded-xl transition-all ${
                  isActive ? 'text-primaryCyan' : 'text-textMuted'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] font-heading font-medium truncate">{item.label}</span>
            </NavLink>
          );
        })}
        {/* Settings button as the 6th item on mobile */}
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-12 h-12 rounded-xl transition-all ${
              isActive ? 'text-primaryCyan' : 'text-textMuted'
            }`
          }
        >
          <Settings className="w-5 h-5" />
          <span className="text-[9px] font-heading font-medium">Settings</span>
        </NavLink>
      </nav>
    </>
  );
};
export default Sidebar;
