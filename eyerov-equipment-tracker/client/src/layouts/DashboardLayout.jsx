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
    <div className="flex min-h-screen bg-[#F4F6F9]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[240px]">
        <Navbar
          title={title}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 sm:px-6 lg:px-7">
          {children}
        </main>
      </div>
    </div>
  );
};
