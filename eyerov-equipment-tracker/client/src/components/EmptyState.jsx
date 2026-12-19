import { PackageOpen, Plus, RotateCcw } from 'lucide-react';

export const EmptyState = ({
  hasFilters = false,
  onAddClick,
  onClearFilters,
}) => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
      <PackageOpen className="h-7 w-7" />
    </div>
    <h3 className="mt-4 text-base font-semibold text-slate-900">
      {hasFilters ? 'No matching equipment found' : 'No equipment in inventory yet'}
    </h3>
    <p className="mt-1.5 max-w-sm text-sm text-slate-500">
      {hasFilters
        ? 'Try adjusting your search query or clearing the active filters to view all records.'
        : 'Add your first EyeROV unit, sonar, camera, or sensor to start tracking status in real time.'}
    </p>
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {hasFilters && onClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Clear filters
        </button>
      )}
      {onAddClick && (
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Add Equipment
        </button>
      )}
    </div>
  </div>
);
