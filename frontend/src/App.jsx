import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitIncident from './pages/SubmitIncident';
import ReportsList from './pages/ReportsList';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';
import AnalysisResults from './pages/AnalysisResults';
import Home from './pages/Home';
import './index.css';

const AppLayout = () => {
  const location = useLocation();

  // Dynamically compute navbar title based on active path
  const getNavbarTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Safety Command Dashboard';
    if (path === '/submit') return 'Incident Report Intake';
    if (path === '/reports') return 'Safety Reports Ledger';
    if (path === '/audit-logs') return 'System Operations Audit Logs';
    if (path === '/settings') return 'LLM Engines & Key Settings';
    if (path.startsWith('/analysis/')) return 'Detailed AI Incident Analysis';
    return 'Safety Operations Portal';
  };

  return (
    <div className="app-layout">
      {/* Dynamic Navigation Sidebar */}
      <Sidebar />
      
      {/* Core Viewport */}
      <div className="main-viewport">
        {/* Dynamic Top Navigation Bar */}
        <Navbar title={getNavbarTitle()} />
        
        {/* Main Routed Page Content */}
        <main className="page-content">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/submit" element={<SubmitIncident />} />
            <Route path="/reports" element={<ReportsList />} />
            <Route path="/analysis/:id" element={<AnalysisResults />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/settings" element={<Settings />} />
            {/* Catch-all redirects back to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Secure Protected Dashboard Group */}
            <Route element={<ProtectedRoute />}>
              <Route path="/*" element={<AppLayout />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
