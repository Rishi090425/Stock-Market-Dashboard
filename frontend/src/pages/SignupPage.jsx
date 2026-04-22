/* ============================================================
   EXPLANATION: SignupPage.jsx is the registration page.
   ============================================================ */

import SignupForm from '../components/auth/SignupForm';

const SignupPage = () => {
  return (
    <div className="auth-page">
      <div className="auth-card auth-card-signup">
        <div className="auth-card-header">
          <div className="auth-logo">📈</div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join StockPro and start investing smarter</p>
        </div>
        <SignupForm />
      </div>

      <div className="auth-bg-decoration">
        <div className="auth-blob auth-blob-1"></div>
        <div className="auth-blob auth-blob-2"></div>
      </div>
    </div>
  );
};

export default SignupPage;
