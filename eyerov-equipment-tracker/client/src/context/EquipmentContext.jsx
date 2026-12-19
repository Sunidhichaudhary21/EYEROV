import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { useToast } from '../hooks/useToast';
import { equipmentService } from '../services/equipmentService';
import { SOCKET_EVENTS } from '../utils/constants';
import { getErrorMessage } from '../utils/validation';

export const EquipmentContext = createContext(null);

const sortByUpdatedDesc = (items) =>
  [...items].sort((a, b) => {
    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    return timeB - timeA;
  });

const upsertById = (items, incoming) => {
  if (!incoming || !incoming._id) return items;
  const idx = items.findIndex((item) => item._id === incoming._id);
  if (idx === -1) {
    return sortByUpdatedDesc([incoming, ...items]);
  }
  const next = [...items];
  next[idx] = incoming;
  return sortByUpdatedDesc(next);
};

export const EquipmentProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [highlightedRows, setHighlightedRows] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [unreadActivityCount, setUnreadActivityCount] = useState(0);

  // Tracks IDs recently mutated by this browser tab so we don't double-toast our own actions
  const localMutationsRef = useRef(new Set());
  const highlightTimersRef = useRef(new Map());
  const equipmentRef = useRef([]);

  useEffect(() => {
    equipmentRef.current = equipment;
  }, [equipment]);

  const pushActivity = useCallback((entry, { incrementUnread = false } = {}) => {
    const activityItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: entry.timestamp || new Date().toISOString(),
      ...entry,
    };
    setRecentActivity((prev) => [activityItem, ...prev].slice(0, 20));
    if (incrementUnread) {
      setUnreadActivityCount((prev) => Math.min(prev + 1, 99));
    }
  }, []);

  const markActivityRead = useCallback(() => {
    setUnreadActivityCount(0);
  }, []);

  const buildActivityFromRecords = useCallback((records) => {
    return sortByUpdatedDesc(records)
      .slice(0, 6)
      .map((item) => {
        const createdTs = new Date(item.createdAt || 0).getTime();
        const updatedTs = new Date(item.updatedAt || item.createdAt || 0).getTime();
        const isEdited = updatedTs - createdTs > 1500;

        if (isEdited && item.status === 'Maintenance') {
          return {
            id: `seed-${item._id}-${updatedTs}`,
            type: 'maintenance',
            name: item.name,
            message: 'moved to Maintenance',
            timestamp: item.updatedAt,
          };
        }

        if (isEdited) {
          return {
            id: `seed-${item._id}-${updatedTs}`,
            type: 'updated',
            name: item.name,
            message: `status updated to ${item.status}`,
            timestamp: item.updatedAt,
          };
        }

        return {
          id: `seed-${item._id}-${createdTs}`,
          type: 'created',
          name: item.name,
          message: 'added',
          timestamp: item.createdAt || item.updatedAt,
        };
      });
  }, []);

  const flashRow = useCallback((id, type = 'updated') => {
    if (!id) return;
    const prevTimer = highlightTimersRef.current.get(id);
    if (prevTimer) {
      clearTimeout(prevTimer);
    }

    setHighlightedRows((prev) => ({
      ...prev,
      [id]: { type, ts: Date.now() },
    }));

    const timer = setTimeout(() => {
      setHighlightedRows((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      highlightTimersRef.current.delete(id);
    }, 2500);

    highlightTimersRef.current.set(id, timer);
  }, []);

  useEffect(() => {
    const timers = highlightTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const markLocalMutation = useCallback((id) => {
    if (!id) return;
    localMutationsRef.current.add(id);
    setTimeout(() => {
      localMutationsRef.current.delete(id);
    }, 3000);
  }, []);

  const fetchEquipment = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }
    setError('');

    try {
      const data = await equipmentService.getAll();
      const sorted = sortByUpdatedDesc(Array.isArray(data) ? data : []);
      setEquipment(sorted);
      setRecentActivity((prev) =>
        prev.length === 0 ? buildActivityFromRecords(sorted) : prev
      );
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to load equipment inventory.');
      setError(message);
      if (!silent) {
        toast.error(message, 'Load Failed');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [toast, buildActivityFromRecords]);

  const handleReconnect = useCallback(() => {
    fetchEquipment({ silent: true });
    toast.info('Connection restored. Equipment list synchronized.', 'Reconnected');
  }, [fetchEquipment, toast]);

  const { socket, connectionStatus } = useSocket({
    enabled: isAuthenticated,
    onReconnect: handleReconnect,
  });

  // Load full dataset on login, clear on logout
  useEffect(() => {
    if (!isAuthenticated) {
      highlightTimersRef.current.forEach((timer) => clearTimeout(timer));
      highlightTimersRef.current.clear();
      setHighlightedRows({});
      setRecentActivity([]);
      setUnreadActivityCount(0);
      setEquipment([]);
      setError('');
      setLastSyncedAt(null);
      return;
    }
    fetchEquipment();
  }, [isAuthenticated, fetchEquipment]);

  // Register and cleanly remove Socket.IO event listeners
  useEffect(() => {
    if (!socket || !isAuthenticated) return undefined;

    const handleCreated = (created) => {
      setEquipment((prev) => upsertById(prev, created));
      setLastSyncedAt(new Date().toISOString());

      if (!localMutationsRef.current.has(created?._id)) {
        flashRow(created?._id, 'created');
        pushActivity(
          {
            type: 'created',
            name: created.name,
            message: 'added',
            timestamp: created.createdAt || new Date().toISOString(),
          },
          { incrementUnread: true }
        );
        toast.info(`"${created.name}" was added.`, 'New Equipment');
      }
    };

    const handleUpdated = (updated) => {
      setEquipment((prev) => upsertById(prev, updated));
      setLastSyncedAt(new Date().toISOString());

      if (!localMutationsRef.current.has(updated?._id)) {
        flashRow(updated?._id, 'updated');
        pushActivity(
          {
            type: updated.status === 'Maintenance' ? 'maintenance' : 'updated',
            name: updated.name,
            message:
              updated.status === 'Maintenance'
                ? 'moved to Maintenance'
                : `status updated to ${updated.status}`,
            timestamp: updated.updatedAt || new Date().toISOString(),
          },
          { incrementUnread: true }
        );
        toast.info(
          `"${updated.name}" updated (${updated.status}).`,
          'Equipment Updated'
        );
      }
    };

    const handleDeleted = (payload) => {
      const deletedId = payload?._id || payload?.id;
      if (!deletedId) return;

      const knownItem = equipmentRef.current.find((item) => item._id === deletedId);

      const timer = highlightTimersRef.current.get(deletedId);
      if (timer) {
        clearTimeout(timer);
        highlightTimersRef.current.delete(deletedId);
      }
      setHighlightedRows((prev) => {
        if (!prev[deletedId]) return prev;
        const next = { ...prev };
        delete next[deletedId];
        return next;
      });

      setEquipment((prev) => prev.filter((item) => item._id !== deletedId));
      setLastSyncedAt(new Date().toISOString());

      if (!localMutationsRef.current.has(deletedId)) {
        pushActivity(
          {
            type: 'deleted',
            name: knownItem?.name || 'Equipment',
            message: 'deleted',
            timestamp: new Date().toISOString(),
          },
          { incrementUnread: true }
        );
        toast.info('An equipment record was removed.', 'Equipment Deleted');
      }
    };

    socket.on(SOCKET_EVENTS.CREATED, handleCreated);
    socket.on(SOCKET_EVENTS.UPDATED, handleUpdated);
    socket.on(SOCKET_EVENTS.DELETED, handleDeleted);

    return () => {
      socket.off(SOCKET_EVENTS.CREATED, handleCreated);
      socket.off(SOCKET_EVENTS.UPDATED, handleUpdated);
      socket.off(SOCKET_EVENTS.DELETED, handleDeleted);
    };
  }, [socket, isAuthenticated, toast, flashRow, pushActivity]);

  const addEquipment = useCallback(
    async (payload) => {
      const created = await equipmentService.create(payload);
      markLocalMutation(created._id);
      setEquipment((prev) => upsertById(prev, created));
      setLastSyncedAt(new Date().toISOString());
      pushActivity({
        type: 'created',
        name: created.name,
        message: 'added',
        timestamp: created.createdAt || new Date().toISOString(),
      });
      toast.success(`"${created.name}" added to inventory.`);
      return created;
    },
    [markLocalMutation, pushActivity, toast]
  );

  const updateEquipment = useCallback(
    async (id, payload) => {
      markLocalMutation(id);
      const updated = await equipmentService.update(id, payload);
      setEquipment((prev) => upsertById(prev, updated));
      setLastSyncedAt(new Date().toISOString());
      pushActivity({
        type: updated.status === 'Maintenance' ? 'maintenance' : 'updated',
        name: updated.name,
        message:
          updated.status === 'Maintenance'
            ? 'moved to Maintenance'
            : `status updated to ${updated.status}`,
        timestamp: updated.updatedAt || new Date().toISOString(),
      });
      toast.success(`"${updated.name}" updated successfully.`);
      return updated;
    },
    [markLocalMutation, pushActivity, toast]
  );

  const deleteEquipment = useCallback(
    async (id, name) => {
      markLocalMutation(id);
      await equipmentService.remove(id);
      setEquipment((prev) => prev.filter((item) => item._id !== id));
      setLastSyncedAt(new Date().toISOString());
      pushActivity({
        type: 'deleted',
        name: name || 'Equipment',
        message: 'deleted',
        timestamp: new Date().toISOString(),
      });
      toast.success(name ? `"${name}" removed from inventory.` : 'Equipment deleted.');
    },
    [markLocalMutation, pushActivity, toast]
  );

  // Dashboard statistics ALWAYS computed from the complete dataset (never filtered)
  const stats = useMemo(() => {
    const counts = {
      total: equipment.length,
      available: 0,
      inUse: 0,
      maintenance: 0,
    };

    for (const item of equipment) {
      if (item.status === 'Available') counts.available += 1;
      else if (item.status === 'In Use') counts.inUse += 1;
      else if (item.status === 'Maintenance') counts.maintenance += 1;
    }

    return counts;
  }, [equipment]);

  const availableTypes = useMemo(() => {
    const unique = new Set();
    equipment.forEach((item) => {
      if (item.type) unique.add(item.type);
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [equipment]);

  const value = useMemo(
    () => ({
      equipment,
      stats,
      availableTypes,
      loading,
      error,
      connectionStatus,
      lastSyncedAt,
      highlightedRows,
      recentActivity,
      unreadActivityCount,
      markActivityRead,
      fetchEquipment,
      addEquipment,
      updateEquipment,
      deleteEquipment,
    }),
    [
      equipment,
      stats,
      availableTypes,
      loading,
      error,
      connectionStatus,
      lastSyncedAt,
      highlightedRows,
      recentActivity,
      unreadActivityCount,
      markActivityRead,
      fetchEquipment,
      addEquipment,
      updateEquipment,
      deleteEquipment,
    ]
  );

  return (
    <EquipmentContext.Provider value={value}>{children}</EquipmentContext.Provider>
  );
};
