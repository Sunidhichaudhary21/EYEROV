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
  <div className="flex flex-col gap-3 border-b border-blue-100/70 px-4 py-4 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
    {/* Top row on mobile: Title + Clear button */}
    <div className="flex items-center justify-between gap-2">
      <h2 className="shrink-0 text-[15px] font-bold text-slate-900">
        {tableTitle}
      </h2>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-100 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-[#EEF4FE] hover:text-[#1146A6] xl:hidden"
          title="Clear all filters"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Clear</span>
        </button>
      )}
    </div>

    {/* Middle: Search + Type + Status */}
    <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5 xl:justify-center">
      <div className="relative w-full sm:min-w-[180px] sm:max-w-[240px] sm:flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search equipment..."
          aria-label="Filter equipment by name"
          className="w-full rounded-xl border border-blue-100/90 bg-[#F8FAFD] py-2.5 pl-8 pr-8 text-xs font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1A58C9] focus:bg-white focus:ring-2 focus:ring-[#1A58C9]/15 sm:py-2"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
        <select
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value)}
          aria-label="Filter by equipment type"
          className="w-full rounded-xl border border-blue-100/90 bg-[#F8FAFD] px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition hover:border-blue-200 focus:border-[#1A58C9] focus:bg-white focus:ring-2 focus:ring-[#1A58C9]/15 sm:w-auto sm:py-2"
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
          className="w-full rounded-xl border border-blue-100/90 bg-[#F8FAFD] px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition hover:border-blue-200 focus:border-[#1A58C9] focus:bg-white focus:ring-2 focus:ring-[#1A58C9]/15 sm:w-auto sm:py-2"
        >
          <option value="All">All Statuses</option>
          {EQUIPMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="hidden items-center gap-1 rounded-xl border border-blue-100 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-[#EEF4FE] hover:text-[#1146A6] xl:inline-flex"
          title="Clear all filters"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      )}
    </div>

    {/* Right: Export CSV + Add Equipment */}
    <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
      <button
        type="button"
        onClick={onExportCsv}
        disabled={filteredCount === 0}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-blue-100 bg-white px-3 text-xs font-semibold text-[#1146A6] shadow-sm transition hover:bg-[#EEF4FE] disabled:cursor-not-allowed disabled:opacity-50 sm:h-auto sm:py-2"
        title="Export visible equipment records to CSV"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Export CSV</span>
      </button>

      <button
        type="button"
        onClick={onAddClick}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1146A6] to-[#1A58C9] px-3.5 text-xs font-semibold text-white shadow-md shadow-blue-800/20 transition hover:from-[#0E3B8D] hover:to-[#154BB0] active:scale-[0.99] sm:h-auto sm:py-2"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Add Equipment</span>
      </button>
    </div>
  </div>
);
