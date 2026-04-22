/* ============================================================
   EXPLANATION: Navbar.jsx uses BOTH contexts:
   
   1. AuthContext → displays username, role badge, watchlist count,
      admin panel link (conditional), and logout button
   
   2. ThemeContext → theme toggle button (sun/moon icon)
   
   Key features:
   - Watchlist count badge (live from AuthContext.watchlistCount)
   - Conditional admin link (only shown if user.role === 'admin')
   - Logout clears token and redirects to login
   - Theme toggle switches CSS variables globally via data-theme
   ============================================================ */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout, watchlistCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* ── Logo ── */}
        <Link to="/dashboard" className="navbar-logo">
          <span className="logo-icon">📈</span>
          <span className="logo-text">StockPro</span>
        </Link>

        {/* ── Navigation Links (only when logged in) ── */}
        {isAuthenticated && (
          <ul className="navbar-links">
            <li>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
            </li>
            <li>
              <Link to="/user-panel" className="nav-link">
                My Portfolio
              </Link>
            </li>
            {/* Only render Admin Panel link for admin users */}
            {isAdmin && (
              <li>
                <Link to="/admin" className="nav-link admin-link">
                  Admin Panel
                </Link>
              </li>
            )}
          </ul>
        )}

        {/* ── Right Side Controls ── */}
        <div className="navbar-right">
          {/* Watchlist Badge — shows count from AuthContext */}
          {isAuthenticated && (
            <Link to="/dashboard" className="watchlist-badge" title="Watchlist">
              ⭐
              {watchlistCount > 0 && (
                <span className="badge-count">{watchlistCount}</span>
              )}
            </Link>
          )}

          {/* Theme Toggle Button (sun for light, moon for dark) */}
          <button
            id="theme-toggle-btn"
            className="theme-toggle"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {/* User Info + Logout */}
          {isAuthenticated ? (
            <div className="navbar-user">
              <span className="user-greeting">
                Hi, <strong>{user?.name?.split(' ')[0]}</strong>
              </span>
              {isAdmin && <span className="role-badge">ADMIN</span>}
              <button
                id="logout-btn"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
