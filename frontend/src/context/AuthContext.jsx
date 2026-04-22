/* ============================================================
   EXPLANATION: AuthContext.jsx implements React's Context API for auth.
   
   Context API allows us to share state globally across all components
   WITHOUT passing props down through every level (prop drilling).
   
   What AuthContext provides globally:
   - user: The logged-in user object (name, email, role, watchlist)
   - token: JWT string stored in localStorage
   - isLoading: true while checking initial auth state
   - login(userData, token): Called after login/signup
   - logout(): Clears user and token, redirects to login
   - updateWatchlistCount(): Re-fetches user to update watchlist count
   
   How it works:
   1. createContext() creates the context object
   2. AuthProvider wraps the entire app (in main.jsx)
   3. Any component can useContext(AuthContext) to read the values
   4. When login() or logout() is called, all subscribed components re-render
   ============================================================ */

import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

// 1. Create the context
const AuthContext = createContext(null);

// 2. Create the Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('stockToken') || null);
  const [isLoading, setIsLoading] = useState(true);

  // On app startup, verify the stored token is still valid
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('stockToken');
      if (storedToken) {
        try {
          // Set the token in Axios headers so this request is authenticated
          api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          const response = await api.get('/auth/me');
          setUser(response.data.user);
          setToken(storedToken);
        } catch (error) {
          // Token is invalid or expired — clear everything
          localStorage.removeItem('stockToken');
          setUser(null);
          setToken(null);
          delete api.defaults.headers.common['Authorization'];
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  // Called after successful login or signup
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('stockToken', authToken);
    // Set token in Axios default headers for all future requests
    api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
  };

  // Called when user clicks logout
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('stockToken');
    delete api.defaults.headers.common['Authorization'];
  };

  // Called when watchlist changes to update the badge count in Navbar
  const updateUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to refresh user data');
    }
  };

  // The value object is what all consumers of this context receive
  const contextValue = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token, // Boolean: true if token exists
    isAdmin: user?.role === 'admin', // Boolean: true if admin role
    login,
    logout,
    updateUser,
    watchlistCount: user?.watchlist?.length || 0,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom hook for easy consumption (useAuth() instead of useContext(AuthContext))
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};

export default AuthContext;
