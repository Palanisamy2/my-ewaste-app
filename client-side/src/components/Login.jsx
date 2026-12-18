import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CheckCircle2, Eye, EyeOff, Leaf, LogIn } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';
import api from '../api/client';
import '../styles/Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('Please enter both username and password.', {
        position: 'top-center',
        autoClose: 3000,
        theme: 'colored',
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/api/auth/login', {
        username: username.trim(),
        password,
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('username', response.data.username);
      localStorage.setItem('email', response.data.email);
      localStorage.setItem('role', response.data.role || 'user');

      toast.success('Login successful!', {
        position: 'top-center',
        autoClose: 3000,
        theme: 'colored',
      });

      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
      const detail =
        error.response?.data?.detail || 'Login failed! Please check your credentials.';
      toast.error(detail, {
        position: 'top-center',
        autoClose: 3000,
        theme: 'colored',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <div>
            <span className="auth-aside-badge">
              <Leaf size={14} /> eWasteCare Portal
            </span>
            <h3>Welcome back to cleaner electronics recycling.</h3>
            <p>
              Sign in to submit e-waste reports, track pickup status, and see your
              verified CO₂ savings grow.
            </p>
          </div>
          <ul className="auth-aside-list">
            <li>
              <CheckCircle2 size={17} /> Instant Roboflow e-waste classification
            </li>
            <li>
              <CheckCircle2 size={17} /> Live GPS &amp; manual address lookup
            </li>
            <li>
              <CheckCircle2 size={17} /> Unlock eco milestones &amp; badges
            </li>
          </ul>
        </aside>

        <form className="auth-card" onSubmit={handleLogin}>
          <div className="auth-card-header">
            <h2>May I know who you are?</h2>
            <p>Enter your account credentials to continue.</p>
          </div>

          <div className="ew-field">
            <label className="ew-label" htmlFor="login-username">
              Username
            </label>
            <input
              id="login-username"
              className="ew-input"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="ew-field">
            <label className="ew-label" htmlFor="login-password">
              Password
            </label>
            <div className="auth-password-wrap">
              <input
                id="login-password"
                className="ew-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="auth-password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            className="ew-btn ew-btn-primary"
            type="submit"
            disabled={submitting}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            <LogIn size={17} />
            {submitting ? 'Logging in...' : 'Login'}
          </button>

          <p className="auth-footer-text">
            Don't have any account? <Link to="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
