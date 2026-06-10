import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const Navbar = ({ title }) => {
  const { user } = useAuth();
  const { isLightMode, toggleTheme } = useTheme();

  if (!user) return null;

  return (
    <header className="top-navbar">
      <div className="navbar-title">
        <h1>{title || 'Safety Operations Dashboard'}</h1>
      </div>
      <div className="navbar-system-status" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        <button onClick={toggleTheme} className="theme-toggle" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
          {isLightMode ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="status-pulse"></div>
          <span>Security Link: ACTIVE</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
