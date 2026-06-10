import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogIn, Lock, Mail, AlertTriangle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-glow-top"></div>
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-wrapper">
            <ShieldAlert size={36} className="auth-logo-icon" />
          </div>
          <h1>Safety Operations</h1>
          <p className="auth-subtitle">Incident Report Analyzer Portal</p>
        </div>

        {error && (
          <div className="auth-error-banner">
            <AlertTriangle size={18} className="error-icon" />
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Security Email</label>
            <div className="input-icon-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                placeholder="officer@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password">Secret Password</label>
            </div>
            <div className="input-icon-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-auth" disabled={submitting}>
            {submitting ? (
              <span className="btn-loader-wrapper">
                <span className="spinner-mini"></span>
                <span>Authenticating...</span>
              </span>
            ) : (
              <>
                <LogIn size={18} />
                <span>Verify Credentials & Enter</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            New Officer? <Link to="/register">Register Security Account</Link>
          </p>
        </div>
      </div>
      <div className="auth-glow-bottom"></div>
    </div>
  );
};

export default Login;
