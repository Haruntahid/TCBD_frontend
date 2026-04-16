import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './components/dashboard/Dashboard';
import { InventoryView } from './components/inventory/InventoryView';
import { useAuthStore } from './store/authStore';
import { Toaster } from 'sonner';
import { LoginPage } from './components/auth/LoginPage';
import { useThemeStore } from './store/themeStore';

const App = () => {
  const { isAuthenticated, user } = useAuthStore();
  const theme = useThemeStore((state) => state.theme);
  const isDarkTheme = theme === 'dark' || theme === 'ocean' || theme === 'forest' || theme === 'violet';

  return (
    <BrowserRouter>
      <div className={`min-h-screen bg-background text-foreground theme-${theme} ${isDarkTheme ? 'dark' : ''}`}>
        <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
          <Route
            path="/"
            element={isAuthenticated ? <Layout /> : <Navigate to="/login" replace />}
          >
            <Route index element={<Navigate to={user?.role === 'Viewer' ? '/dashboard' : '/inventory'} replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="inventory" element={<InventoryView />} />
          </Route>
          <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
        </Routes>
        <Toaster position="bottom-right" theme={isDarkTheme ? 'dark' : 'light'} richColors />
      </div>
    </BrowserRouter>
  );
};

export default App;
