import { useEffect, useState } from 'react';
import {
  Anchor,
  BatteryCharging,
  Box,
  Cable,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pencil,
  Radar,
  Sun,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { EQUIPMENT_STATUSES, STATUS_CONFIG } from '../utils/constants';
import { formatDateTime, formatRelativeTime } from '../utils/formatDate';
import { StatusBadge } from './StatusBadge';

const TYPE_STYLE_MAP = {
  rov: {
    Icon: Anchor,
    thumb: 'bg-slate-900 text-blue-300',
    pill: 'bg-blue-50 text-blue-700 border-blue-100',
  },
  camera: {
    Icon: Camera,
    thumb: 'bg-slate-900 text-sky-300',
    pill: 'bg-sky-50 text-sky-700 border-sky-100',
  },
  sonar: {
    Icon: Radar,
    thumb: 'bg-slate-900 text-emerald-300',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
  sensor: {
    Icon: Radar,
    thumb: 'bg-slate-900 text-teal-300',
    pill: 'bg-teal-50 text-teal-700 border-teal-100',
  },
  tether: {
    Icon: Cable,
    thumb: 'bg-slate-900 text-indigo-300',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  },
  manipulator: {
    Icon: Wrench,
    thumb: 'bg-slate-900 text-violet-300',
    pill: 'bg-violet-50 text-violet-700 border-violet-100',
  },
  motor: {
    Icon: Cpu,
    thumb: 'bg-slate-900 text-blue-300',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  },
  controller: {
    Icon: Cpu,
    thumb: 'bg-slate-900 text-amber-300',
    pill: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  lighting: {
    Icon: Sun,
    thumb: 'bg-slate-900 text-yellow-300',
    pill: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  battery: {
    Icon: BatteryCharging,
    thumb: 'bg-slate-900 text-rose-300',
    pill: 'bg-rose-50 text-rose-700 border-rose-100',
  },
  'power supply': {
    Icon: BatteryCharging,
    thumb: 'bg-slate-900 text-orange-300',
    pill: 'bg-orange-50 text-orange-700 border-orange-100',
  },
};

const getTypeVisual = (type = '') => {
  const key = type.trim().toLowerCase();
  if (TYPE_STYLE_MAP[key]) return TYPE_STYLE_MAP[key];

  // Partial keyword match for custom user-entered types
  const match = Object.keys(TYPE_STYLE_MAP).find((k) => key.includes(k));
  if (match) return TYPE_STYLE_MAP[match];

  return {
    Icon: Box,
    thumb: 'bg-slate-800 text-slate-200',
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
  };
};

const getPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  if (currentPage > 3) pages.push('...');
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (currentPage < totalPages - 2) pages.push('...');
  pages.push(totalPages);
  return pages;
};

const EquipmentThumbnail = ({ item, visual, onPreview }) => {
  const [imgError, setImgError] = useState(false);
  const { Icon: TypeIcon } = visual;

  useEffect(() => {
    setImgError(false);
  }, [item.imageUrl]);

  if (item.imageUrl && !imgError) {
    return (
      <button
        type="button"
        onClick={() => onPreview?.(item)}
        className="group/thumb relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-200/90 bg-slate-900 shadow-sm transition hover:ring-2 hover:ring-brand-500/30"
        title={`View ${item.name} image`}
      >
        <img
          src={item.imageUrl}
          alt={item.name}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition duration-200 group-hover/thumb:scale-110"
        />
      </button>
    );
  }

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${visual.thumb}`}
    >
      <TypeIcon className="h-4 w-4" />
    </div>
  );
};

export const EquipmentTable = ({
  items,
  totalFilteredCount,
  page = 1,
  pageSize = 6,
  highlightedRows = {},
  updatingStatusId,
  onPageChange,
  onEdit,
  onDelete,
  onQuickStatusChange,
}) => {
  const [previewItem, setPreviewItem] = useState(null);
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
  const startIdx = (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, totalFilteredCount);
  const pageButtons = getPageNumbers(page, totalPages);

  return (
    <div>
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Equipment Name</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Created Date</th>
              <th className="px-5 py-3">Last Updated</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => {
              const isUpdating = updatingStatusId === item._id;
              const config = STATUS_CONFIG[item.status];
              const visual = getTypeVisual(item.type);

              const highlight = highlightedRows[item._id];
              const rowKey = highlight ? `${item._id}-${highlight.ts}` : item._id;
              const flashClass =
                highlight?.type === 'created'
                  ? 'animate-row-flash-created'
                  : highlight?.type === 'updated'
                  ? 'animate-row-flash-updated'
                  : '';

              return (
                <tr
                  key={rowKey}
                  className={`group transition-colors hover:bg-slate-50/90 ${flashClass}`}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <EquipmentThumbnail
                        item={item}
                        visual={visual}
                        onPreview={setPreviewItem}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[13px] font-semibold text-slate-900">
                            {item.name}
                          </span>
                          {highlight && (
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                highlight.type === 'created'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-sky-100 text-sky-700'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 animate-pulse rounded-full ${
                                  highlight.type === 'created'
                                    ? 'bg-emerald-500'
                                    : 'bg-sky-500'
                                }`}
                              />
                              {highlight.type === 'created' ? 'New' : 'Live'}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {item.type} unit
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${visual.pill}`}
                    >
                      {item.type}
                    </span>
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={item.status} />
                      {onQuickStatusChange && (
                        <div className="relative">
                          <select
                            value={item.status}
                            disabled={isUpdating}
                            onChange={(e) =>
                              onQuickStatusChange(item, e.target.value)
                            }
                            aria-label={`Change status for ${item.name}`}
                            title="Quick status change"
                            className={`appearance-none rounded-md border border-transparent bg-transparent py-1 pl-1 pr-5 text-[11px] font-medium text-slate-500 opacity-60 outline-none transition hover:border-slate-200 hover:bg-white hover:opacity-100 focus:border-brand-500 focus:bg-white focus:opacity-100 focus:ring-2 ${
                              config?.ringClass || 'focus:ring-brand-500/20'
                            } disabled:cursor-not-allowed disabled:opacity-40`}
                          >
                            {EQUIPMENT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                    {formatDateTime(item.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-3.5">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-slate-700">
                        {formatDateTime(item.updatedAt)}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(item.updatedAt)}
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600"
                        title={`Edit ${item.name}`}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50/50 text-rose-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-100 hover:text-rose-700"
                        title={`Delete ${item.name}`}
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalFilteredCount > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row">
          <p className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-800">{startIdx}</span> to{' '}
            <span className="font-semibold text-slate-800">{endIdx}</span> of{' '}
            <span className="font-semibold text-slate-800">{totalFilteredCount}</span>{' '}
            results
          </p>

          {totalPages > 1 && onPageChange && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {pageButtons.map((btn, idx) =>
                btn === '...' ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1.5 text-xs text-slate-400"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={btn}
                    type="button"
                    onClick={() => onPageChange(btn)}
                    className={`flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
                      btn === page
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {btn}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Image Lightbox Preview */}
      {previewItem && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="animate-scale-in relative max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {previewItem.name}
                </p>
                <p className="text-[11px] text-slate-400">{previewItem.type}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close image preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex max-h-[65vh] items-center justify-center bg-slate-950 p-2">
              <img
                src={previewItem.imageUrl}
                alt={previewItem.name}
                className="max-h-[60vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
