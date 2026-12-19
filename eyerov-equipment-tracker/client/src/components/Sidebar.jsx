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
      badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
    },
    {
      to: '/equipment/in-use',
      label: 'In Use',
      icon: Navigation,
      count: stats.inUse,
      badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/80',
    },
    {
      to: '/equipment/maintenance',
      label: 'Maintenance',
      icon: Wrench,
      count: stats.maintenance,
      badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
    },
  ];

  const renderContent = () => (
    <div className="flex h-full flex-col border-r border-blue-100/90 bg-white/90 text-slate-700 backdrop-blur-md shadow-[4px_0_24px_-16px_rgba(30,64,175,0.12)]">
      {/* Brand header */}
      <div className="flex h-[72px] items-center justify-between border-b border-blue-100/70 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B57C6] to-[#1140A0] text-white shadow-md shadow-blue-900/15">
            <Anchor className="h-[18px] w-[18px]" />
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-bold tracking-tight text-slate-900">
              EyeROV
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Marine Robotics Fleet
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-ice-200 hover:text-slate-700 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav
        className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5"
        aria-label="Sidebar"
      >
        <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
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
                  ? 'bg-gradient-to-r from-[#1146A6] to-[#1A58C9] text-white shadow-md shadow-blue-800/20'
                  : 'text-slate-600 hover:bg-[#EEF4FE] hover:text-[#1146A6]'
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
                        : 'text-slate-400 group-hover:text-[#1146A6]'
                    }`}
                  />
                  <span>{label}</span>
                </span>
                {typeof count === 'number' && (
                  <span
                    className={`min-w-[22px] rounded-full px-2 py-0.5 text-center text-[11px] font-bold leading-4 tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : badgeClass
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
      <div className="border-t border-blue-100/80 px-3 pb-4 pt-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl border border-blue-100/70 bg-[#F5F8FE] px-2.5 py-2">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1B57C6] to-[#1140A0] text-xs font-bold text-white shadow-sm">
            {getInitials(user?.name)}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#F5F8FE] bg-emerald-500" />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-semibold text-slate-900">
              {user?.name || 'EyeROV Admin'}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {user?.email || ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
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
      <aside className="hidden w-[244px] shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {renderContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <aside className="relative z-50 w-[244px] max-w-[82vw] shadow-2xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
};
