/* ============================================================
   EXPLANATION: ProtectedRoute.jsx guards routes based on auth & role.
   
   React Router v6 doesn't have built-in route protection.
   We build our own using the <Navigate> component.
   
   How it works:
   1. Get auth state from AuthContext
   2. While loading (checking stored token) → show spinner
   3. If not authenticated → redirect to /login
   4. If adminOnly=true and user is not admin → redirect to /dashboard
   5. Otherwise → render the protected page component (children)
   
   Usage in App.jsx:
   <ProtectedRoute>
     <DashboardPage />
   </ProtectedRoute>
   
   <ProtectedRoute adminOnly>
     <AdminPanelPage />
   </ProtectedRoute>
   ============================================================ */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  // Show loading spinner while verifying JWT on page refresh
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // Not logged in → redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Admin-only route but user is not admin → redirect to dashboard
  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // All checks passed → render the page
  return children;
};

export default ProtectedRoute;
