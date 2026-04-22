/* ============================================================
   EXPLANATION: LoginForm.jsx is a controlled form component.
   
   "Controlled" means React state controls the form values:
   - useState stores email and password
   - onChange updates state on every keystroke
   - onSubmit calls the backend API, then updates AuthContext
   
   Flow:
   1. User enters email + password
   2. onSubmit: POST /api/auth/login
   3. Backend verifies credentials → returns JWT + user
   4. auth.login(user, token) stores in Context + localStorage
   5. Navigate to /dashboard
   ============================================================ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const LoginForm = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Update state on every input change
  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();  // Prevent default browser form submission
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', formData);
      const { user, token } = response.data;

      // Store in AuthContext and localStorage
      login(user, token);

      toast.success(`Welcome back, ${user.name}! 🚀`);

      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form id="login-form" className="auth-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="login-email" className="form-label">Email Address</label>
        <input
          id="login-email"
          type="email"
          name="email"
          className="form-input"
          placeholder="your@email.com"
          value={formData.email}
          onChange={handleChange}
          required
          autoComplete="email"
        />
      </div>

      <div className="form-group">
        <label htmlFor="login-password" className="form-label">Password</label>
        <input
          id="login-password"
          type="password"
          name="password"
          className="form-input"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          required
          autoComplete="current-password"
        />
      </div>

      <button
        id="login-submit-btn"
        type="submit"
        className="btn btn-primary btn-full"
        disabled={isLoading}
      >
        {isLoading ? 'Logging in...' : 'Login'}
      </button>

      <p className="auth-switch">
        Don't have an account?{' '}
        <Link to="/signup" className="auth-link">Sign up here</Link>
      </p>

      {/* Demo credentials for easy testing */}
      <div className="demo-credentials">
        <p className="demo-title">Demo Credentials:</p>
        <p>Admin: <code>admin@stock.com</code> / <code>admin123</code></p>
        <p>User: <code>user@stock.com</code> / <code>user123</code></p>
      </div>
    </form>
  );
};

export default LoginForm;
