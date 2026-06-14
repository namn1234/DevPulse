import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Sessions from './pages/Sessions.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Goals from './pages/Goals.jsx';
import Standups from './pages/Standups.jsx';
import Insights from './pages/Insights.jsx';
import GitHub from './pages/GitHub.jsx';
import Settings from './pages/Settings.jsx';
import Auth from './pages/Auth.jsx';
import { Toaster } from 'react-hot-toast';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-darkBg text-textPrimary">
        <div className="w-8 h-8 rounded-full border-2 border-slate-800 border-t-primaryCyan animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

// Main Layout Wrapper
const AppLayout = () => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-darkBg text-textPrimary">
      <Sidebar />
      <main className="flex-1 pb-24 md:pb-8 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/standups" element={<Standups />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/github" element={<GitHub />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export const App = () => {
  return (
    <AuthProvider>
      <SocketProvider>
        {/* Toast Notifier */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1A1D27',
              color: '#E6EDF3',
              border: '1px solid #334155',
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '12px',
            },
          }}
        />
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </SocketProvider>
    </AuthProvider>
  );
};
export default App;
