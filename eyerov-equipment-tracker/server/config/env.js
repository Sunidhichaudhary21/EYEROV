import dotenv from 'dotenv';

dotenv.config();

const parseClientOrigins = (raw) => {
  if (!raw) return ['http://localhost:5173', 'http://localhost:3000'];
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri:
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eyerov_equipment_tracker',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'eyerov_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  clientOrigins: parseClientOrigins(process.env.CLIENT_URL),
  adminName: (process.env.ADMIN_NAME || 'EyeROV Admin').trim(),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  allowPublicRegistration: process.env.ALLOW_PUBLIC_REGISTRATION === 'true',
};

export const validateEnv = () => {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    throw new Error(
      'JWT_SECRET must be set in environment variables and be at least 16 characters long.'
    );
  }

  if (!env.allowPublicRegistration) {
    if (!env.adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.adminEmail)) {
      throw new Error(
        'ADMIN_EMAIL must be set to a valid email address in environment variables.'
      );
    }
    if (!env.adminPassword || env.adminPassword.length < 6) {
      throw new Error(
        'ADMIN_PASSWORD must be set in environment variables and be at least 6 characters long.'
      );
    }
  }
};
