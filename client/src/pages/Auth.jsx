import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';
import { Terminal, Shield, User, Mail, Lock } from 'lucide-react';

export const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    username: '',
  });

  const { login, register, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      const success = await login(formData.email, formData.password);
      if (success) navigate('/');
    } else {
      const success = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.username
      );
      if (success) navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-darkBg text-textPrimary px-4 relative overflow-hidden select-none">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primaryCyan/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-secondaryViolet/10 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-darkCard border border-slate-800 rounded-2xl p-8 glow-card relative z-10"
      >
        {/* Logo and title */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primaryCyan to-secondaryViolet flex items-center justify-center mb-3 shadow-lg shadow-primaryCyan/20">
            <Terminal className="text-darkBg w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-3xl font-heading font-bold bg-gradient-to-r from-primaryCyan to-secondaryViolet bg-clip-text text-transparent">
            DEVPULSE
          </h1>
          <p className="text-textMuted text-sm mt-1">
            Personal Developer Productivity OS
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              {/* Name field */}
              <div className="space-y-1">
                <label className="text-xs font-heading font-medium tracking-wider text-textMuted uppercase">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Ada Lovelace"
                    className="w-full pl-10 pr-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none transition-all text-sm font-mono placeholder:text-textMuted/50 text-textPrimary"
                  />
                </div>
              </div>

              {/* Username field */}
              <div className="space-y-1">
                <label className="text-xs font-heading font-medium tracking-wider text-textMuted uppercase">
                  Username
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted">
                    <Terminal className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="adalovelace"
                    className="w-full pl-10 pr-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none transition-all text-sm font-mono placeholder:text-textMuted/50 text-textPrimary"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email field */}
          <div className="space-y-1">
            <label className="text-xs font-heading font-medium tracking-wider text-textMuted uppercase">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="ada@devpulse.com"
                className="w-full pl-10 pr-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none transition-all text-sm font-mono placeholder:text-textMuted/50 text-textPrimary"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1">
            <label className="text-xs font-heading font-medium tracking-wider text-textMuted uppercase">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none transition-all text-sm font-mono placeholder:text-textMuted/50 text-textPrimary"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 mt-6 bg-gradient-to-r from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl shadow-lg shadow-primaryCyan/20 flex items-center justify-center gap-2"
          >
            <Shield className="w-4 h-4 stroke-[2.5]" />
            {isLogin ? 'AUTHENTICATE' : 'INITIALIZE SYSTEM'}
          </button>
        </form>

        {/* Toggle link */}
        <div className="text-center mt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs text-textMuted hover:text-primaryCyan transition-colors font-heading tracking-wide"
          >
            {isLogin
              ? "DON'T HAVE AN ACCOUNT? REGISTER HERE"
              : 'ALREADY ENROLLED? SIGN IN HERE'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
export default Auth;
