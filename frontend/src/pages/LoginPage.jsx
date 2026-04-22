/* ============================================================
   EXPLANATION: LoginPage.jsx is the page wrapper for the login UI.
   It renders the LoginForm component and adds page-level layout.
   ============================================================ */

import LoginForm from '../components/auth/LoginForm';

const LoginPage = () => {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card-header">
          <div className="auth-logo">📈</div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Login to your StockPro account</p>
        </div>
        <LoginForm />
      </div>

      {/* Decorative background elements */}
      <div className="auth-bg-decoration">
        <div className="auth-blob auth-blob-1"></div>
        <div className="auth-blob auth-blob-2"></div>
      </div>
    </div>
  );
};

export default LoginPage;
