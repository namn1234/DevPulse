import { useContext, useEffect, useState } from 'react';
import { SocketContext } from '../context/SocketContext.jsx';
import { AuthContext } from '../context/AuthContext.jsx';

export const useTimer = () => {
  const socket = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!socket || !user?._id) return;

    // Check for existing running session on register/mount
    socket.emit('register_user', user._id);

    const handleSync = (data) => {
      if (data.isRunning) {
        setIsRunning(true);
        setIsPaused(data.isPaused);
        setSeconds(data.durationSeconds);
      } else {
        setIsRunning(false);
        setIsPaused(false);
        setSeconds(0);
      }
    };

    const handleStateChange = (data) => {
      setIsRunning(data.isRunning);
      if (data.isRunning) {
        setIsPaused(data.isPaused);
      } else {
        setIsPaused(false);
        setSeconds(0);
      }
    };

    const handleTick = (data) => {
      setSeconds(data.durationSeconds);
    };

    socket.on('session_sync', handleSync);
    socket.on('session_state_changed', handleStateChange);
    socket.on('timer_tick', handleTick);

    return () => {
      socket.off('session_sync', handleSync);
      socket.off('session_state_changed', handleStateChange);
      socket.off('timer_tick', handleTick);
    };
  }, [socket, user]);

  const startTimer = () => {
    if (socket && user?._id) {
      socket.emit('start_session', { userId: user._id });
    }
  };

  const pauseTimer = () => {
    if (socket && user?._id) {
      socket.emit('pause_session', { userId: user._id });
    }
  };

  const resumeTimer = () => {
    if (socket && user?._id) {
      socket.emit('resume_session', { userId: user._id });
    }
  };

  const endTimer = () => {
    if (socket && user?._id) {
      socket.emit('end_session', { userId: user._id });
    }
  };

  // Format helper: seconds -> HH:MM:SS
  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0'),
    ].join(':');
  };

  return {
    isRunning,
    isPaused,
    seconds,
    formattedTime: formatTime(seconds),
    startTimer,
    pauseTimer,
    resumeTimer,
    endTimer,
  };
};
export default useTimer;
