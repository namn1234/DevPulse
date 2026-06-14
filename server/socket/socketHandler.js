let ioInstance = null;
const onlineUsers = new Map(); // Map of userId -> socketId
const activeSessions = new Map(); // Map of userId -> { startTime, isPaused, accumulatedSeconds, lastTickTime }

export const initSocketHandler = (io) => {
  ioInstance = io;

  // Global interval to tick active sessions every second
  setInterval(() => {
    for (const [userId, session] of activeSessions.entries()) {
      if (session.isPaused) continue;

      const socketId = onlineUsers.get(userId);
      if (!socketId) continue;

      const now = Date.now();
      const elapsed = Math.floor((now - session.lastTickTime) / 1000);
      session.accumulatedSeconds += elapsed;
      session.lastTickTime = now;

      // Emit duration tick
      io.to(socketId).emit('timer_tick', {
        durationSeconds: session.accumulatedSeconds,
      });
    }
  }, 1000);

  io.on('connection', (socket) => {
    console.log(`[SOCKET] Socket connected: ${socket.id}`);

    // Join room / register user
    socket.on('register_user', (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        console.log(`[SOCKET] User registered: ${userId} -> Socket: ${socket.id}`);

        // Check if there is already an active session running in memory
        const active = activeSessions.get(userId);
        if (active) {
          socket.emit('session_sync', {
            isRunning: true,
            isPaused: active.isPaused,
            durationSeconds: active.accumulatedSeconds,
          });
        } else {
          socket.emit('session_sync', { isRunning: false });
        }
      }
    });

    // Start Session Event
    socket.on('start_session', ({ userId }) => {
      if (!userId) return;

      activeSessions.set(userId, {
        startTime: Date.now(),
        isPaused: false,
        accumulatedSeconds: 0,
        lastTickTime: Date.now(),
      });

      console.log(`[SOCKET] Live session started for user: ${userId}`);
      socket.emit('session_state_changed', { isRunning: true, isPaused: false });
    });

    // Pause Session Event
    socket.on('pause_session', ({ userId }) => {
      const session = activeSessions.get(userId);
      if (session) {
        // Accumulate final seconds before pausing
        const now = Date.now();
        const elapsed = Math.floor((now - session.lastTickTime) / 1000);
        session.accumulatedSeconds += elapsed;
        session.isPaused = true;
        
        console.log(`[SOCKET] Live session paused for user: ${userId}`);
        socket.emit('session_state_changed', { isRunning: true, isPaused: true });
      }
    });

    // Resume Session Event
    socket.on('resume_session', ({ userId }) => {
      const session = activeSessions.get(userId);
      if (session) {
        session.isPaused = false;
        session.lastTickTime = Date.now();
        
        console.log(`[SOCKET] Live session resumed for user: ${userId}`);
        socket.emit('session_state_changed', { isRunning: true, isPaused: false });
      }
    });

    // End Session Event
    socket.on('end_session', ({ userId }) => {
      const session = activeSessions.get(userId);
      if (session) {
        activeSessions.delete(userId);
        console.log(`[SOCKET] Live session ended for user: ${userId}`);
      }
      socket.emit('session_state_changed', { isRunning: false });
    });

    socket.on('disconnect', () => {
      // Find and remove from onlineUsers
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          console.log(`[SOCKET] User unregistered: ${userId}`);
          break;
        }
      }
      console.log(`[SOCKET] Socket disconnected: ${socket.id}`);
    });
  });
};

export const getIO = () => ioInstance;
export const getOnlineUsers = () => onlineUsers;
export const getActiveSessions = () => activeSessions;
