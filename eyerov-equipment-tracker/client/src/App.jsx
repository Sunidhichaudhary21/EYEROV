import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from './components/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { EquipmentProvider } from './context/EquipmentContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

const ProtectedDashboard = ({ view }) => (
  <ProtectedRoute>
    <DashboardPage view={view} />
  </ProtectedRoute>
);

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <EquipmentProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<Navigate to="/login" replace />} />

              <Route path="/" element={<ProtectedDashboard view="dashboard" />} />
              <Route
                path="/equipment"
                element={<ProtectedDashboard view="all" />}
              />
              <Route
                path="/equipment/available"
                element={<ProtectedDashboard view="available" />}
              />
              <Route
                path="/equipment/in-use"
                element={<ProtectedDashboard view="in-use" />}
              />
              <Route
                path="/equipment/maintenance"
                element={<ProtectedDashboard view="maintenance" />}
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
          <ToastContainer />
        </EquipmentProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
