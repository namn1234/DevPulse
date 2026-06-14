import React, { createContext, useEffect, useState, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext.jsx';
import toast from 'react-hot-toast';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    // Establish connection to socket server
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl);
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    if (socket && user?._id) {
      // Register user when authenticated
      socket.emit('register_user', user._id);

      // Listen for background notifications
      socket.on('notification', (data) => {
        toast((t) => (
          <div className="flex flex-col gap-1">
            <span className="font-heading font-semibold text-sm flex items-center gap-1.5 text-primaryCyan">
              {data.type === 'warning' ? '⚠️' : '🔔'} {data.title}
            </span>
            <span className="text-xs text-textPrimary leading-normal">{data.message}</span>
          </div>
        ), {
          duration: 6000,
          position: 'top-right',
          style: {
            background: '#1A1D27',
            color: '#E6EDF3',
            border: '1px solid #334155',
          },
        });
      });
    }

    return () => {
      if (socket) {
        socket.off('notification');
      }
    };
  }, [socket, user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
