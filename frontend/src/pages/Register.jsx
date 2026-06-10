import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldPlus, UserPlus, Mail, Lock, User, UserCheck, AlertTriangle } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Analyst');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password, role);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Email might already exist.');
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
            <ShieldPlus size={36} className="auth-logo-icon" />
          </div>
          <h1>Create Security Account</h1>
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
            <label htmlFor="name">Full Name</label>
            <div className="input-icon-wrapper">
              <User size={18} className="input-icon" />
              <input
                id="name"
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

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
            <label htmlFor="password">Secret Password (min 6 chars)</label>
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

          <div className="form-group">
            <label htmlFor="role">Security Role</label>
            <div className="input-icon-wrapper">
              <UserCheck size={18} className="input-icon" />
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={submitting}
                required
              >
                <option value="Analyst">Analyst (View & Search Reports)</option>
                <option value="Safety Officer">Safety Officer (Create & Edit Reports)</option>
                <option value="Admin">Admin (Full Access & Settings Configuration)</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-auth" disabled={submitting}>
            {submitting ? (
              <span className="btn-loader-wrapper">
                <span className="spinner-mini"></span>
                <span>Registering Account...</span>
              </span>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Initialize Safety Account</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an Account? <Link to="/login">Sign In Here</Link>
          </p>
        </div>
      </div>
      <div className="auth-glow-bottom"></div>
    </div>
  );
};

export default Register;
