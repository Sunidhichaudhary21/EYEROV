import { useEffect, useRef, useState } from 'react';
import { Bell, Calendar, Menu, Search, X } from 'lucide-react';
import { useEquipment } from '../hooks/useEquipment';
import { formatHeaderDate, formatRelativeTime } from '../utils/formatDate';
import { ConnectionIndicator } from './ConnectionIndicator';

export const Navbar = ({
  title,
  searchQuery,
  onSearchChange,
  onOpenSidebar,
}) => {
  const {
    connectionStatus,
    recentActivity,
    unreadActivityCount,
    markActivityRead,
  } = useEquipment();

  const searchInputRef = useRef(null);
  const bellWrapRef = useRef(null);
  const [bellOpen, setBellOpen] = useState(false);

  // Ctrl + K / Cmd + K focuses the global search input
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close activity popover on outside click
  useEffect(() => {
    if (!bellOpen) return undefined;
    const handleClickOutside = (event) => {
      if (bellWrapRef.current && !bellWrapRef.current.contains(event.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [bellOpen]);

  const handleToggleBell = () => {
    setBellOpen((prev) => {
      const next = !prev;
      if (next && unreadActivityCount > 0) {
        markActivityRead();
      }
      return next;
    });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2.5 border-b border-blue-100/80 bg-white/85 px-3.5 backdrop-blur-md sm:h-[72px] sm:gap-4 sm:px-6 lg:px-7">
      {/* Left: Mobile menu button + Title */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-slate-600 transition hover:bg-[#EEF4FE] hover:text-[#1146A6] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      {/* Center: Global Search with Ctrl+K hint */}
      <div className="hidden max-w-md flex-1 md:block">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search equipment by name, type..."
            aria-label="Global search equipment"
            className="w-full rounded-xl border border-blue-100/90 bg-[#F8FAFD] py-2.5 pl-10 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1A58C9] focus:bg-white focus:ring-2 focus:ring-[#1A58C9]/15"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-blue-100 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-400 shadow-sm">
              Ctrl + K
            </kbd>
          )}
        </div>
      </div>

      {/* Right: Notification Bell, Live Pill, Date */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <div className="relative" ref={bellWrapRef}>
          <button
            type="button"
            onClick={handleToggleBell}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-[#EEF4FE] hover:text-[#1146A6]"
            aria-label="Recent live notifications"
            title="Live activity updates"
          >
            <Bell className="h-[19px] w-[19px]" />
            {unreadActivityCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1146A6] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadActivityCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="animate-scale-in fixed inset-x-3 top-[68px] z-30 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_18px_50px_-15px_rgba(30,64,175,0.22)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Live Notifications
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {recentActivity.length} recent
                </span>
              </div>
              <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                {recentActivity.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">
                    No activity recorded yet.
                  </p>
                ) : (
                  recentActivity.slice(0, 6).map((item) => (
                    <div key={item.id} className="px-4 py-2.5 text-xs">
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-900">
                          {item.name}
                        </span>{' '}
                        {item.message}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <ConnectionIndicator status={connectionStatus} />

        <div className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 xl:flex">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span>{formatHeaderDate()}</span>
        </div>
      </div>
    </header>
  );
};
