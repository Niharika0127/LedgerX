import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar.jsx';
import Icon from '../../components/icons/Icon.jsx';
import { getCurrentUser, loginUser, startSession } from '../../services/auth.js';

export default function Page() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // If already logged in, redirect to dashboard
  if (getCurrentUser()) return <Navigate to="/dashboard" replace />;

  const registered = location.state?.registered;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const result = loginUser(email, password);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    startSession(result.user);
    const dest = result.user.onboardingComplete ? '/dashboard' : '/onboarding';
    navigate(dest, { replace: true });
  };

  return (
    <>
      <Navbar variant="login" />
      <main className="login-container">
        <section className="login-content">
          <div className="login-badge"> Secure Financial Access</div>
          <h1>
            Welcome back to
            <span> LedgerX.</span>
          </h1>
          <p>
            Sign in to access your Financial Digital Twin, track your finances
            and explore your financial future.
          </p>
          <div className="login-highlights">
            <div className="highlight-card">
              <div className="highlight-icon"><Icon name="twin" size={22}/></div>
              <div>
                <h3>Financial Digital Twin</h3>
                <p>Your complete financial picture in one place.</p>
              </div>
            </div>
            <div className="highlight-card">
              <div className="highlight-icon"><Icon name="simulation" size={22}/></div>
              <div>
                <h3>Smart Simulations</h3>
                <p>Explore the impact of your financial decisions.</p>
              </div>
            </div>
            <div className="highlight-card">
              <div className="highlight-icon"><Icon name="projection" size={22}/></div>
              <div>
                <h3>Future Projection</h3>
                <p>See where your current financial path can lead.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="login-card">
          <div className="login-card-heading">
            <h2>Sign in</h2>
            <p>Enter your credentials to continue.</p>
          </div>
          {registered && (
            <p
              style={{
                padding: '10px',
                background: '#e8f7ef',
                color: '#23734d',
                borderRadius: 8,
                marginBottom: 12,
              }}
            >
              Account created! Sign in with your new credentials.
            </p>
          )}
          <form onSubmit={handleSubmit}>
            <div className="login-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="login-form-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>
              </div>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {error && (
              <p className="form-feedback error-feedback" role="alert">
                {error}
              </p>
            )}
            <button className="login-submit" type="submit">
              Sign In
              <span>→</span>
            </button>
          </form>
          <div className="login-divider">
            <span>DEMO MODE</span>
          </div>
          <p className="auth-demo-note">
            Demo accounts are stored only in this browser.
          </p>
          <p className="login-register">
            Don't have an account?{' '}
            <Link to="/register">Create one</Link>
          </p>
        </section>
      </main>
    </>
  );
}
