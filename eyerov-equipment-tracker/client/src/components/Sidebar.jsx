import {
  Anchor,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Navigation,
  Wrench,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useEquipment } from '../hooks/useEquipment';

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const Sidebar = ({ isOpen, onClose, onLogout }) => {
  const { user } = useAuth();
  const { stats } = useEquipment();

  const navItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: '/equipment',
      label: 'All Equipment',
      icon: ClipboardList,
      end: true,
    },
    {
      to: '/equipment/available',
      label: 'Available',
      icon: CheckCircle2,
      count: stats.available,
      badgeClass: 'bg-emerald-500 text-white',
    },
    {
      to: '/equipment/in-use',
      label: 'In Use',
      icon: Navigation,
      count: stats.inUse,
      badgeClass: 'bg-blue-500 text-white',
    },
    {
      to: '/equipment/maintenance',
      label: 'Maintenance',
      icon: Wrench,
      count: stats.maintenance,
      badgeClass: 'bg-amber-500 text-white',
    },
  ];

  const renderContent = () => (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      {/* Brand header */}
      <div className="flex h-[72px] items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/25">
            <Anchor className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-bold tracking-wide text-white">EyeROV</p>
            <p className="text-[11px] font-medium text-slate-400">
              Equipment Tracker
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3" aria-label="Sidebar">
        <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Menu
        </p>

        {navItems.map(({ to, label, icon: Icon, count, badgeClass, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-blue-950/50'
                  : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{label}</span>
                </span>
                {typeof count === 'number' && (
                  <span
                    className={`min-w-[22px] rounded-full px-2 py-0.5 text-center text-[11px] font-bold tabular-nums leading-4 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : badgeClass || 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Profile + Logout */}
      <div className="border-t border-white/[0.08] px-3 pb-4 pt-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl px-2.5 py-2">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-700 text-xs font-bold text-white ring-1 ring-white/15">
            {getInitials(user?.name)}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-navy-900 bg-emerald-400" />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-semibold text-white">
              {user?.name || 'EyeROV Admin'}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {user?.email || ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut className="h-[17px] w-[17px] text-slate-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-[240px] shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {renderContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="animate-fade-in fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <aside className="relative z-50 w-[240px] max-w-[80vw] shadow-2xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
};
