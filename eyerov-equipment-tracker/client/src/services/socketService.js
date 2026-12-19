import { io } from 'socket.io-client';

let socket = null;

const getSocketUrl = () => {
  const configured = import.meta.env.VITE_SOCKET_URL?.trim();
  if (configured) return configured;
  // Empty string / undefined connects to same origin (proxied by Vite in dev & Nginx in Docker)
  return window.location.origin;
};

export const connectSocket = () => {
  if (socket) {
    if (!socket.connected) {
      socket.connect();
    }
    return socket;
  }

  socket = io(getSocketUrl(), {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    autoConnect: true,
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};
