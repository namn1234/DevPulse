import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Middlewares & Utilities
import { errorHandler } from './middleware/errorHandler.js';
import { initSocketHandler } from './socket/socketHandler.js';
import { initCronJobs } from './utils/cronJobs.js';

// Routes
import authRoutes from './routes/auth.js';
import sessionRoutes from './routes/sessions.js';
import projectRoutes from './routes/projects.js';
import goalRoutes from './routes/goals.js';
import standupRoutes from './routes/standups.js';
import statsRoutes from './routes/stats.js';
import githubRoutes from './routes/github.js';

// Configuration
dotenv.config();

const app = express();
const server = http.createServer(app);

// CORS config
const corsOptions = {
  origin: '*', // Allow all origins for simplicity in local dev (Vite default or others)
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // Support larger base64 avatar uploads
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/devpulse';
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('🟢 MongoDB Connected successfully'))
  .catch((err) => {
    console.error('🔴 MongoDB Connection Error:', err.message);
    process.exit(1);
  });

// Socket.io Server Setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

initSocketHandler(io);

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/standups', standupRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/github', githubRoutes);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'DevPulse API is healthy' });
});

// Centralized Error Handler
app.use(errorHandler);

// Initialize Cron Jobs
initCronJobs();

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running in port ${PORT}`);
});
