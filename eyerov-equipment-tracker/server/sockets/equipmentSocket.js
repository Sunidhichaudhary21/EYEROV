import { Server } from 'socket.io';
import { isOriginAllowed } from '../config/cors.js';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { parseCookieHeader, verifyToken } from '../utils/generateToken.js';

let ioInstance = null;

export const SOCKET_EVENTS = {
  CREATED: 'equipment:created',
  UPDATED: 'equipment:updated',
  DELETED: 'equipment:deleted',
};

const extractSocketToken = (socket) => {
  const cookies = parseCookieHeader(socket.handshake.headers?.cookie || '');
  if (cookies[env.cookieName]) {
    return cookies[env.cookieName];
  }

  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.trim();
  }

  const headerAuth = socket.handshake.headers?.authorization;
  if (headerAuth && headerAuth.startsWith('Bearer ')) {
    return headerAuth.slice(7).trim();
  }

  return null;
};

export const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        if (isOriginAllowed(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Socket CORS origin blocked: ${origin}`));
      },
      credentials: true,
      methods: ['GET', 'POST'],
    },
    pingTimeout: 20000,
    pingInterval: 10000,
  });

  // Authenticate every incoming Socket.IO connection
  ioInstance.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error('AUTH_REQUIRED'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub).select('name email');
      if (!user) {
        return next(new Error('AUTH_INVALID'));
      }

      if (!env.allowPublicRegistration && user.email !== env.adminEmail) {
        return next(new Error('AUTH_INVALID'));
      }

      socket.user = {
        id: String(user._id),
        name: user.name,
        email: user.email,
      };
      return next();
    } catch {
      return next(new Error('AUTH_INVALID'));
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log(
      `[Socket.IO] Connected: ${socket.id} (${socket.user?.email || 'unknown'}) | Total: ${ioInstance.engine.clientsCount}`
    );

    socket.on('disconnect', (reason) => {
      console.log(
        `[Socket.IO] Disconnected: ${socket.id} (${reason}) | Total: ${ioInstance.engine.clientsCount}`
      );
    });
  });

  return ioInstance;
};

export const getIO = () => ioInstance;

export const emitEquipmentCreated = (equipment) => {
  if (!ioInstance) return;
  ioInstance.emit(SOCKET_EVENTS.CREATED, equipment);
};

export const emitEquipmentUpdated = (equipment) => {
  if (!ioInstance) return;
  ioInstance.emit(SOCKET_EVENTS.UPDATED, equipment);
};

export const emitEquipmentDeleted = (id) => {
  if (!ioInstance) return;
  const normalizedId = String(id);
  ioInstance.emit(SOCKET_EVENTS.DELETED, { _id: normalizedId, id: normalizedId });
};
