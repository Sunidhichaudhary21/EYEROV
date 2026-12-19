import { createContext, useCallback, useMemo, useRef, useState } from 'react';

export const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const toast = { id, type, title, message };

      setToasts((prev) => [...prev.slice(-4), toast]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          dismissToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({
      toasts,
      dismissToast,
      toast: {
        success: (message, title = 'Success') =>
          addToast({ type: 'success', title, message }),
        error: (message, title = 'Error') =>
          addToast({ type: 'error', title, message, duration: 5500 }),
        warning: (message, title = 'Notice') =>
          addToast({ type: 'warning', title, message }),
        info: (message, title = 'Live Update') =>
          addToast({ type: 'info', title, message, duration: 3500 }),
      },
    }),
    [toasts, dismissToast, addToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
};
