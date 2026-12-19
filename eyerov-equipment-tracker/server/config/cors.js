import { env } from './env.js';

export const isOriginAllowed = (origin) => {
  // Allow non-browser clients (curl, Postman, server-to-server, same-origin proxy)
  if (!origin) return true;
  if (env.clientOrigins.includes(origin)) return true;
  if (env.nodeEnv !== 'production') {
    return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  }
  return false;
};

export const corsOptions = {
  origin(origin, callback) {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS origin blocked: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
