import { Activity, Pencil, PlusCircle, Trash2, Wrench } from 'lucide-react';
import { formatRelativeTime } from '../utils/formatDate';

const ACTIVITY_STYLE = {
  created: {
    Icon: PlusCircle,
    wrap: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  updated: {
    Icon: Pencil,
    wrap: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  maintenance: {
    Icon: Wrench,
    wrap: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  deleted: {
    Icon: Trash2,
    wrap: 'bg-rose-50 text-rose-600 border-rose-100',
  },
};

export const RecentActivityCard = ({ items = [] }) => {
  const visible = items.slice(0, 4);

  return (
    <div className="flex flex-col rounded-2xl border border-blue-100/80 bg-white/95 p-5 shadow-card backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Recent Activity
        </h2>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <Activity className="h-7 w-7 text-slate-300" />
          <p className="mt-2 text-xs text-slate-400">
            Changes will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="mt-3.5 flex-1 divide-y divide-slate-100">
          {visible.map((entry) => {
            const meta = ACTIVITY_STYLE[entry.type] || ACTIVITY_STYLE.updated;
            const { Icon } = meta;

            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${meta.wrap}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="truncate text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {entry.name}
                    </span>{' '}
                    {entry.message}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap text-[11px] text-slate-400">
                  {formatRelativeTime(entry.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
