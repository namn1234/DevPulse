# 💡 DevPulse: Personal Productivity & Performance OS for Developers

**DevPulse** is a personal, telemetry-driven productivity OS designed specifically for developers. It centralizes coding sessions, project statuses, bug counts, standups, goals, and public GitHub telemetry into a cohesive, interactive dark-themed dashboard. 

---

## 🚀 Key Features

1. **Telemetry & Auth System**: Robust JWT access + refresh token rotation with bcrypt password hashing and API rate-limiting protection.
2. **Real-time Coding Sessions**: An active timer synchronized across open browser tabs via Socket.io. Saves sessions with active milestones, project association, and tags.
3. **Standups Ledger**: Log daily achievements, blockers, and plans. Integrates with the overall focus score.
4. **Project & Bug Tracking**: Track project milestones, repo references, active bug lists (categorized by severity), and aggregated project hours.
5. **Insights Engine (DevWrapped)**: Rich visualizations (using Recharts) displaying focus stats, weekly project hours, language distribution, and average coding sessions.
6. **Focus Score Telemetry**: A daily performance metric (0–100) combining standup completeness, goal updates, coding duration, session count, and mood.
7. **GitHub Integration**: Imports public statistics, repositories, language distributions, and commit volume directly from GitHub REST API (no OAuth needed).
8. **Goal Tracker**: Set short/long-term targets with interactive progress bars.

---

## 📂 Repository Structure

```text
devpulse/
├── client/                      # Frontend Vite + React + Tailwind App
│   ├── src/
│   │   ├── api/                 # Axios interceptors (JWT auth rotation)
│   │   ├── components/          # Reusable UI widgets & Shell Sidebar
│   │   ├── context/             # AuthContext, SocketContext
│   │   ├── hooks/               # useTimer (Socket.io custom timer hook)
│   │   ├── pages/               # Dashboard, Auth, Projects, etc.
│   │   ├── App.jsx              # Routing & ProtectedRoute wrapping
│   │   └── main.jsx
│   ├── tailwind.config.js       # Custom DevPulse color scheme
│   └── vite.config.js
│
└── server/                      # Node.js + Express + Socket.io Server
    ├── controllers/             # Request handlers for auth, sessions, projects
    ├── middleware/              # JWT verification, errorHandler, rateLimiter
    ├── models/                  # Mongoose MongoDB schemas
    ├── routes/                  # REST endpoints mapping
    ├── socket/                  # Real-time state syncing and countdowns
    ├── utils/                   # Focus calculators, GitHub fetchers, cron jobs
    └── server.js                # Core entry point
```

---

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** (v18.x or later recommended)
- **MongoDB** (Local Community Edition running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 1. Server Configuration
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file using the configuration template below.

#### Server Environment Variables (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devpulse
JWT_SECRET=your_super_secure_access_token_secret_1234!
JWT_REFRESH_SECRET=your_super_secure_refresh_token_secret_5678!
```

4. Start the server (runs in development mode with nodemon):
   ```bash
   npm run dev
   ```

---

### 2. Client Configuration
1. Navigate to the `client` directory:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file using the configuration template below.

#### Client Environment Variables (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

4. Start the Vite React development server:
   ```bash
   npm run dev
   ```

---

## 📊 Focus Score Calculation (0-100)

Your daily **Focus Score** evaluates multi-dimensional productivity parameters calculated via a nightly cron job or live triggers:
- **Coding Duration (Max 40 pts)**: Earn 10 points per hour spent coding.
- **Sessions Velocity (Max 20 pts)**: Earn 5 points per completed session.
- **Daily Standup (Max 10 pts)**: Earn 10 points for completing the daily standup logs.
- **Goal Completion (Max 20 pts)**: Earn points proportioned to completed/updated goals.
- **Mood Telemetry (Max 10 pts)**: Scaled points based on mood self-assessments (e.g., Happy/Focused = 10, Stressed/Tired = 5).

---

## 🚀 Deployment Guide

### Backend (Express & MongoDB)
- **Database**: Spin up a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas). Update the `MONGODB_URI` connection string in your environment.
- **Hosting (Render/Railway/Heroku)**:
  - Deploy the `server` subfolder.
  - Set Node environment variables corresponding to the `.env` requirements.
  - Ensure CORS origin allows the deployed client address.

### Frontend (Vite Static Hosting)
- **Hosting (Vercel/Netlify/GitHub Pages)**:
  - Set the Build Command to `npm run build` and Output Directory to `dist`.
  - Add client environment variables `VITE_API_URL` pointing to your deployed backend API and `VITE_SOCKET_URL` pointing to your WebSocket server.
