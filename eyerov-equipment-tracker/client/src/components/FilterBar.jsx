import { Download, Plus, RotateCcw, Search, X } from 'lucide-react';
import { EQUIPMENT_STATUSES } from '../utils/constants';

export const FilterBar = ({
  tableTitle = 'All Equipment',
  searchQuery,
  typeFilter,
  statusFilter,
  availableTypes,
  hasActiveFilters,
  filteredCount,
  onSearchChange,
  onTypeChange,
  onStatusChange,
  onClearFilters,
  onExportCsv,
  onAddClick,
}) => (
  <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
    {/* Left: Title */}
    <h2 className="shrink-0 text-[15px] font-bold text-slate-900">
      {tableTitle}
    </h2>

    {/* Middle: Search + Type + Status */}
    <div className="flex flex-1 flex-wrap items-center gap-2.5 xl:justify-center">
      <div className="relative min-w-[180px] flex-1 sm:max-w-[240px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search equipment..."
          aria-label="Filter equipment by name"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-7 text-xs font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <select
        value={typeFilter}
        onChange={(e) => onTypeChange(e.target.value)}
        aria-label="Filter by equipment type"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
      >
        <option value="All">All Types</option>
        {availableTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter by equipment status"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
      >
        <option value="All">All Statuses</option>
        {EQUIPMENT_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          title="Clear all filters"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      )}
    </div>

    {/* Right: Export CSV + Add Equipment */}
    <div className="flex shrink-0 items-center gap-2.5">
      <button
        type="button"
        onClick={onExportCsv}
        disabled={filteredCount === 0}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        title="Export visible equipment records to CSV"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Export CSV</span>
      </button>

      <button
        type="button"
        onClick={onAddClick}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99]"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Add Equipment</span>
      </button>
    </div>
  </div>
);
