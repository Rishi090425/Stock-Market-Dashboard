/* ============================================================
   EXPLANATION: SignupForm.jsx handles new user registration.
   
   Additional validation vs login:
   - Password confirmation (passwords must match client-side)
   - Name field
   - Role selection (user/admin for demo purposes)
   
   After successful signup, we're automatically logged in
   (the backend returns a JWT on signup too).
   ============================================================ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const SignupForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match!');
    }

    if (formData.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    setIsLoading(true);

    try {
      const { confirmPassword, ...dataToSend } = formData; // Don't send confirmPassword to backend
      const response = await api.post('/auth/signup', dataToSend);
      const { user, token } = response.data;

      login(user, token);
      toast.success(`Account created! Welcome, ${user.name}! 🎉`);
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.error || 'Signup failed. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form id="signup-form" className="auth-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="signup-name" className="form-label">Full Name</label>
        <input
          id="signup-name"
          type="text"
          name="name"
          className="form-input"
          placeholder="John Doe"
          value={formData.name}
          onChange={handleChange}
          required
          minLength={2}
        />
      </div>

      <div className="form-group">
        <label htmlFor="signup-email" className="form-label">Email Address</label>
        <input
          id="signup-email"
          type="email"
          name="email"
          className="form-input"
          placeholder="your@email.com"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="signup-role" className="form-label">Account Type</label>
        <select
          id="signup-role"
          name="role"
          className="form-input form-select"
          value={formData.role}
          onChange={handleChange}
        >
          <option value="user">User (Investor)</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="signup-password" className="form-label">Password</label>
        <input
          id="signup-password"
          type="password"
          name="password"
          className="form-input"
          placeholder="Minimum 6 characters"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={6}
        />
      </div>

      <div className="form-group">
        <label htmlFor="signup-confirm-password" className="form-label">Confirm Password</label>
        <input
          id="signup-confirm-password"
          type="password"
          name="confirmPassword"
          className="form-input"
          placeholder="Re-enter your password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />
      </div>

      <button
        id="signup-submit-btn"
        type="submit"
        className="btn btn-primary btn-full"
        disabled={isLoading}
      >
        {isLoading ? 'Creating Account...' : 'Create Account'}
      </button>

      <p className="auth-switch">
        Already have an account?{' '}
        <Link to="/login" className="auth-link">Login here</Link>
      </p>
    </form>
  );
};

export default SignupForm;
