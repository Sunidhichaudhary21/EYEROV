import http from 'http';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { corsOptions } from './config/cors.js';
import { connectDB, getDatabaseStatus, isDatabaseConnected } from './config/db.js';
import { env, validateEnv } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import equipmentRoutes from './routes/equipmentRoutes.js';
import { initSocket } from './sockets/equipmentSocket.js';
import { ensureAdminUser } from './utils/ensureAdminUser.js';

validateEnv();

const app = express();
const httpServer = http.createServer(app);

// Initialize Socket.IO with authentication and CORS
initSocket(httpServer);

// Security & request middleware
app.disable('x-powered-by');
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// Health check endpoint (used by Docker Compose and diagnostics)
app.get('/api/health', (_req, res) => {
  const dbConnected = isDatabaseConnected();
  return res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    status: dbConnected ? 'ok' : 'degraded',
    database: getDatabaseStatus(),
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/equipment', equipmentRoutes);

// 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    await ensureAdminUser();
  } catch (err) {
    console.error(
      `[Server] Startup aborted: ${err?.message || 'Verify MONGO_URI and ensure MongoDB is running.'}`
    );
    process.exit(1);
  }

  httpServer.listen(env.port, () => {
    console.log(
      `[Server] EyeROV Equipment Tracker API running on http://localhost:${env.port} (${env.nodeEnv})`
    );
    console.log(`[Server] Allowed CORS origins: ${env.clientOrigins.join(', ')}`);
  });
};

const shutdown = (signal) => {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
  httpServer.close(() => {
    console.log('[Server] HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
