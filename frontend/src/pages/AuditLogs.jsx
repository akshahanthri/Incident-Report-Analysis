import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  History, 
  Search, 
  ShieldCheck, 
  Clock, 
  User, 
  AlertTriangle,
  Info,
  Key,
  Database,
  Sparkles,
  Trash2,
  Edit
} from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const { authFetch, API_URL, user } = useAuth();

  // Load Audit Logs on Mount
  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const response = await authFetch(`${API_URL}/audit-logs`);
      const data = await response.json();

      if (response.ok && data.logs) {
        setLogs(data.logs);
      } else {
        setError(data.error?.message || 'Failed to fetch security audit logs');
      }
    } catch (err) {
      setError('Connection failure communicating with audit API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === 'Admin' || user.role === 'Safety Officer')) {
      fetchAuditLogs();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Determine Action Icons and Colors dynamically based on log narrative text
  const getActionStyles = (action) => {
    const text = action.toLowerCase();
    
    if (text.includes('registered') || text.includes('account')) {
      return { icon: <Key size={14} />, color: 'var(--accent-cyan)', bg: 'rgba(14, 165, 233, 0.08)', border: 'rgba(14, 165, 233, 0.25)' };
    }
    if (text.includes('logged in') || text.includes('session')) {
      return { icon: <ShieldCheck size={14} />, color: '#10b981', bg: 'rgba(16, 185, 129, 0.08)', border: 'rgba(16, 185, 129, 0.25)' };
    }
    if (text.includes('created') || text.includes('intake')) {
      return { icon: <Database size={14} />, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.08)', border: 'rgba(99, 102, 241, 0.25)' };
    }
    if (text.includes('updated') || text.includes('modified') || text.includes('settings')) {
      return { icon: <Edit size={14} />, color: 'var(--risk-medium)', bg: 'rgba(234, 179, 8, 0.08)', border: 'rgba(234, 179, 8, 0.25)' };
    }
    if (text.includes('deleted') || text.includes('cascade')) {
      return { icon: <Trash2 size={14} />, color: '#f87171', bg: 'rgba(239, 68, 68, 0.08)', border: 'rgba(239, 68, 68, 0.25)' };
    }
    if (text.includes('analysis') || text.includes('ai') || text.includes('generate')) {
      return { icon: <Sparkles size={14} />, color: '#a855f7', bg: 'rgba(168, 85, 247, 0.08)', border: 'rgba(168, 85, 247, 0.25)' };
    }

    return { icon: <Info size={14} />, color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.08)', border: 'rgba(148, 163, 184, 0.25)' };
  };

  // Client-side quick search filtering
  const filteredLogs = logs.filter(log => {
    const term = search.toLowerCase();
    const actionMatch = log.action?.toLowerCase().includes(term);
    const nameMatch = log.user_name?.toLowerCase().includes(term);
    const emailMatch = log.user_email?.toLowerCase().includes(term);
    const roleMatch = log.user_role?.toLowerCase().includes(term);
    return actionMatch || nameMatch || emailMatch || roleMatch;
  });

  if (user?.role !== 'Admin' && user?.role !== 'Safety Officer') {
    return (
      <div className="unauthorized-container">
        <h2>Security Cleared Personnel Only</h2>
        <p>You must possess Admin or Safety Officer level credentials to access security logs.</p>
      </div>
    );
  }

  return (
    <div className="audit-ledger-viewport animate-fade-in">
      
      {/* 1. Header Toolbar */}
      <div className="card-header" style={{ marginBottom: '28px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>System Audit Ledger</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', marginTop: '4px' }}>
            Comprehensive operational security trail logging system modifications, logins, and safety report analysis events.
          </p>
        </div>
      </div>

      {error && (
        <div className="auth-error-banner" style={{ marginBottom: '24px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Interactive Search Panel */}
      <div className="form-card" style={{ padding: '20px', marginBottom: '28px', background: 'rgba(15,23,42,0.4)', borderColor: 'rgba(255,255,255,0.03)' }}>
        <div className="input-icon-wrapper">
          <Search size={18} className="input-icon" />
          <input
            type="text"
            placeholder="Filter audit events by username, email, specific actions, or role keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* 3. Audit Logs Ledger Table */}
      <div className="table-card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div className="spinner"></div>
          </div>
        ) : filteredLogs.length > 0 ? (
          <div className="table-wrapper">
            <table className="custom-table" style={{ fontSize: '13.5px' }}>
              <thead>
                <tr>
                  <th style={{ width: '220px' }}>Log Ingestion Timestamp</th>
                  <th style={{ width: '200px' }}>User Context</th>
                  <th style={{ width: '120px' }}>Security Role</th>
                  <th>System Log Event Description</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const styles = getActionStyles(log.action);
                  return (
                    <tr key={log.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          <Clock size={13} style={{ color: 'var(--text-muted)' }} />
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      </td>
                      <td>
                        {log.user_name ? (
                          <div>
                            <strong style={{ display: 'block', color: 'white' }}>{log.user_name}</strong>
                            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{log.user_email}</span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>System Engine</span>
                        )}
                      </td>
                      <td>
                        {log.user_role ? (
                          <span className={`badge ${
                            log.user_role === 'Admin' ? 'role-admin' :
                            log.user_role === 'Safety Officer' ? 'role-officer' :
                            'role-analyst'
                          }`} style={{ fontSize: '11px', padding: '2px 8px' }}>
                            {log.user_role}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ 
                            display: 'inline-flex', 
                            padding: '6px', 
                            borderRadius: '6px', 
                            color: styles.color,
                            backgroundColor: styles.bg,
                            border: `1px solid ${styles.border}`
                          }}>
                            {styles.icon}
                          </div>
                          <span style={{ color: 'white', fontWeight: '500', lineHeight: '1.4' }}>{log.action}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
            <History size={36} style={{ marginBottom: '12px' }} />
            <p>No operational logs recorded matching current query parameters.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default AuditLogs;
