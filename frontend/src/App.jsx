/* ============================================================
   EXPLANATION: App.jsx defines the entire routing structure.
   
   React Router v6 concepts used:
   - <BrowserRouter> (in main.jsx): Enables client-side routing
   - <Routes>: Container for all route definitions
   - <Route path="/login" element={<LoginPage>}>: Maps URL to component
   - <Navigate to="/dashboard">: Redirects root "/" to dashboard
   
   Protected routes wrap page components in <ProtectedRoute>:
   <ProtectedRoute> → checks isAuthenticated
   <ProtectedRoute adminOnly> → checks isAuthenticated AND isAdmin
   
   The Navbar is outside <Routes> so it renders on ALL pages.
   Toaster is the global notification system from react-hot-toast.
   ============================================================ */

import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import StockDetailsPage from './pages/StockDetailsPage';
import UserPanelPage from './pages/UserPanelPage';
import AdminPanelPage from './pages/AdminPanelPage';

const App = () => {
  return (
    <>
      {/* Global notification toasts */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--card-bg)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
          },
        }}
      />

      {/* Navbar renders on every page */}
      <Navbar />

      {/* Main content area */}
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected Routes (any logged-in user) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/stock/:symbol"
            element={
              <ProtectedRoute>
                <StockDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-panel"
            element={
              <ProtectedRoute>
                <UserPanelPage />
              </ProtectedRoute>
            }
          />

          {/* Admin-Only Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminPanelPage />
              </ProtectedRoute>
            }
          />

          {/* Default: redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </>
  );
};

export default App;
