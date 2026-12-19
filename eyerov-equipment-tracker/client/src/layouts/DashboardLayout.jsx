import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export const DashboardLayout = ({
  title,
  searchQuery,
  onSearchChange,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('You have been logged out safely.', 'Signed Out');
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative flex min-h-[100dvh] overflow-x-clip bg-gradient-to-b from-[#F5F8FE] via-[#EEF4FE] to-[#E6EFFC]">
      {/* Subtle ocean wave background echoing the login page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="h-36 w-full sm:h-44 md:h-52"
        >
          <path
            fill="#C7DCFC"
            fillOpacity="0.32"
            d="M0,120 C200,56 380,38 580,90 C780,146 980,168 1180,112 C1300,78 1380,68 1440,78 L1440,220 L0,220 Z"
          />
          <path
            fill="#A9C8FA"
            fillOpacity="0.24"
            d="M0,162 C220,118 430,110 650,152 C870,194 1090,188 1265,134 C1345,110 1398,104 1440,108 L1440,220 L0,220 Z"
          />
        </svg>
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:pl-[244px]">
        <Navbar
          title={title}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-3.5 py-4 sm:px-6 sm:py-6 lg:px-7">
          {children}
        </main>
      </div>
    </div>
  );
};
