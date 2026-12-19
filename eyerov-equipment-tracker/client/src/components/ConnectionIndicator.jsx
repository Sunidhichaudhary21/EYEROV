import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

const STATUS_META = {
  connected: {
    label: 'Live',
    title: 'Real-time updates active via Socket.IO',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500 animate-pulse',
    Icon: Wifi,
  },
  connecting: {
    label: 'Reconnecting',
    title: 'Attempting to establish real-time connection...',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    Icon: RefreshCw,
  },
  disconnected: {
    label: 'Offline',
    title: 'Disconnected from live updates server',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-400',
    Icon: WifiOff,
  },
  error: {
    label: 'Disconnected',
    title: 'Real-time connection failed. Retrying automatically...',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    Icon: WifiOff,
  },
};

export const ConnectionIndicator = ({ status = 'disconnected' }) => {
  const meta = STATUS_META[status] || STATUS_META.disconnected;
  const { Icon } = meta;

  return (
    <div
      title={meta.title}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${meta.className}`}
    >
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
      <Icon
        className={`h-3.5 w-3.5 ${status === 'connecting' ? 'animate-spin' : ''}`}
      />
      <span className="hidden sm:inline">{meta.label}</span>
    </div>
  );
};
