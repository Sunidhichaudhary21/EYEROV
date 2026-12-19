import { useEffect, useRef, useState } from 'react';
import { connectSocket, disconnectSocket } from '../services/socketService';

/**
 * Manages the authenticated Socket.IO connection lifecycle, tracks connection state,
 * prevents duplicate listeners (React StrictMode safe), and signals reconnections
 * so callers can resynchronize state with MongoDB.
 */
export const useSocket = ({ enabled, onReconnect }) => {
  const [status, setStatus] = useState('disconnected'); // 'connected' | 'connecting' | 'disconnected' | 'error'
  const [socket, setSocket] = useState(null);
  const hasConnectedRef = useRef(false);
  const onReconnectRef = useRef(onReconnect);

  useEffect(() => {
    onReconnectRef.current = onReconnect;
  }, [onReconnect]);

  useEffect(() => {
    if (!enabled) {
      hasConnectedRef.current = false;
      disconnectSocket();
      setSocket(null);
      setStatus('disconnected');
      return undefined;
    }

    setStatus('connecting');
    const instance = connectSocket();
    setSocket(instance);

    if (instance.connected) {
      setStatus('connected');
      hasConnectedRef.current = true;
    }

    const handleConnect = () => {
      setStatus('connected');
      if (hasConnectedRef.current) {
        onReconnectRef.current?.();
      } else {
        hasConnectedRef.current = true;
      }
    };

    const handleDisconnect = () => {
      setStatus('disconnected');
    };

    const handleReconnectAttempt = () => {
      setStatus('connecting');
    };

    const handleConnectError = () => {
      setStatus('error');
    };

    instance.on('connect', handleConnect);
    instance.on('disconnect', handleDisconnect);
    instance.io.on('reconnect_attempt', handleReconnectAttempt);
    instance.on('connect_error', handleConnectError);

    return () => {
      instance.off('connect', handleConnect);
      instance.off('disconnect', handleDisconnect);
      instance.io.off('reconnect_attempt', handleReconnectAttempt);
      instance.off('connect_error', handleConnectError);
    };
  }, [enabled]);

  return { socket, connectionStatus: status };
};
