import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading-container">
        <div className="spinner"></div>
        <p>Verifying safety credentials...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="unauthorized-container">
        <h2>Access Denied</h2>
        <p>Your current role ({user.role}) is not authorized to view this page.</p>
        <button onClick={() => window.location.href = '/dashboard'}>Return to Dashboard</button>
      </div>
    );
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
