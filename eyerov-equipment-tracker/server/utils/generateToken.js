import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

export const getCookieOptions = () => {
  const maxAgeDays = parseInt(env.jwtExpiresIn, 10);
  const maxAgeMs =
    Number.isFinite(maxAgeDays) && env.jwtExpiresIn.endsWith('d')
      ? maxAgeDays * 24 * 60 * 60 * 1000
      : 7 * 24 * 60 * 60 * 1000;

  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: maxAgeMs,
    path: '/',
  };
};

export const setAuthCookie = (res, token) => {
  res.cookie(env.cookieName, token, getCookieOptions());
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
  });
};

export const parseCookieHeader = (cookieHeader = '') => {
  const cookies = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  });

  return cookies;
};
