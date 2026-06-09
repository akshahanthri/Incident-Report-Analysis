import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <header className="top-navbar">
      <div className="navbar-title">
        <h1>{title || 'Safety Operations Dashboard'}</h1>
      </div>
      <div className="navbar-system-status">
        <div className="status-pulse"></div>
        <span>Security Link: ACTIVE</span>
      </div>
    </header>
  );
};

export default Navbar;
