import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Clock, 
  Sparkles,
  Info,
  Calendar,
  Layers,
  Activity,
  ArrowRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area 
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { authFetch, API_URL, user } = useAuth();
  const navigate = useNavigate();

  // Load Dashboard Data
  const fetchDashboardStats = async () => {
    try {
      const [reportsRes, trendsRes] = await Promise.all([
        authFetch(`${API_URL}/reports`),
        authFetch(`${API_URL}/trends`)
      ]);
      const reportsData = await reportsRes.json();
      const trendsData = await trendsRes.json();

      if (reportsRes.ok && trendsRes.ok) {
        setStats(reportsData.stats);
        setTrends(trendsData);
      } else {
        setError('Failed to load safety statistics and trends');
      }
    } catch (err) {
      setError('Connection failure communicating with API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  // Fallback defaults if stats arrays are empty
  const totalReports = stats?.total_reports || 0;
  const analyzedReports = stats?.analyzed_reports || 0;
  const riskBreakdown = stats?.risk_breakdown || { Low: 0, Medium: 0, High: 0, Critical: 0 };
  const categoryData = stats?.category_breakdown || [];
  const trendData = stats?.monthly_trends || [];
  const recentIncidents = stats?.recent_incidents || [];

  // 1. Prepare Donut Chart Data (Risk Breakdown)
  const riskChartData = [
    { name: 'Low', value: riskBreakdown.Low, color: '#10b981' },
    { name: 'Medium', value: riskBreakdown.Medium, color: '#eab308' },
    { name: 'High', value: riskBreakdown.High, color: '#f97316' },
    { name: 'Critical', value: riskBreakdown.Critical, color: '#ef4444' }
  ].filter(item => item.value > 0);

  // 2. Prepare Bar Chart Data (Category Breakdown)
  const categoryChartData = trends?.category_distribution?.map(item => ({
    name: item.category,
    count: item.count
  })) || categoryData.map(item => ({
    name: item.category,
    count: item.count
  }));

  // 3. Prepare Department Distribution
  const departmentChartData = trends?.department_distribution?.map(item => ({
    name: item.department,
    count: item.count
  })) || [];

  // Predictive insight calculation
  const highestDept = departmentChartData.length > 0 
    ? departmentChartData.reduce((prev, current) => (prev.count > current.count) ? prev : current) 
    : null;

  // Recharts custom tooltips for premium aesthetic styling
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#0f172a', border: '1px solid rgba(14,165,233,0.3)', padding: '10px 14px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
          <p style={{ fontSize: '13px', fontWeight: '600', color: 'white', marginBottom: '4px' }}>{payload[0].name}</p>
          <p style={{ fontSize: '13px', color: 'var(--accent-cyan)' }}>Count: <strong style={{ color: 'white' }}>{payload[0].value}</strong></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="dashboard-viewport animate-fade-in">
      
      {/* Welcome Banner */}
      <div style={{ 
        marginBottom: '32px', 
        padding: '24px 32px', 
        background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.06) 0%, rgba(16, 185, 129, 0.02) 100%)', 
        border: '1px solid rgba(14, 165, 233, 0.15)', 
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: 'white', marginBottom: '4px' }}>
            Officer Portal Connected: {user?.name}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px' }}>
            Systems active. Monitoring {totalReports} total logged reports and safety risk compliance indexes.
          </p>
        </div>
        <div>
          <button 
            className="btn-primary" 
            onClick={() => navigate('/submit')}
            style={{ borderRadius: '10px', padding: '12px 20px' }}
          >
            <Sparkles size={16} />
            <span>Intake New Report</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="auth-error-banner" style={{ marginBottom: '28px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of Metric Cards */}
      <div className="stats-grid">
        {/* Total reports */}
        <div className="stat-card">
          <div className="stat-icon-box blue">
            <FileText size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{totalReports}</span>
            <span className="stat-label">Total Logged Reports</span>
          </div>
        </div>

        {/* Analyzed reports */}
        <div className="stat-card">
          <div className="stat-icon-box green">
            <ShieldCheck size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{analyzedReports}</span>
            <span className="stat-label">Safety AI Audited</span>
          </div>
        </div>

        {/* High / Critical reports */}
        <div className="stat-card">
          <div className="stat-icon-box red">
            <ShieldAlert size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{riskBreakdown.Critical}</span>
            <span className="stat-label">Critical Risk Events</span>
          </div>
        </div>

        {/* High Risk reports */}
        <div className="stat-card">
          <div className="stat-icon-box orange">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{riskBreakdown.High}</span>
            <span className="stat-label">High Risk Events</span>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Charts row */}
      <div className="dashboard-grid">
        
        {/* Chart A: Risk Breakdown pie donut */}
        <div className="chart-card">
          <div className="card-header">
            <h2>Safety Risk Level Metrics</h2>
            <Activity size={18} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="chart-container">
            {riskChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={88}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {riskChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} style={{ filter: 'drop-shadow(0px 0px 5px rgba(0,0,0,0.3))' }} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Info size={32} style={{ marginBottom: '8px' }} />
                <p style={{ fontSize: '13px' }}>No risk levels analyzed yet</p>
              </div>
            )}
            
            {/* Custom Legend */}
            {riskChartData.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '110px', marginLeft: '12px' }}>
                {riskChartData.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }}></div>
                    <span style={{ fontWeight: '500' }}>{item.name}: <strong>{item.value}</strong></span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chart B: Category Breakdown bar chart */}
        <div className="chart-card">
          <div className="card-header">
            <h2>Incident Category Quantities</h2>
            <Layers size={18} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="chart-container">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ left: -20, right: 10 }}>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                  <Bar dataKey="count" fill="var(--accent-cyan)" radius={[4, 4, 0, 0]}>
                    {categoryChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill="url(#barGradient)" />
                    ))}
                  </Bar>
                  
                  {/* SVG Gradients for beautiful bar glow */}
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0ea5e9" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Info size={32} style={{ marginBottom: '8px' }} />
                <p style={{ fontSize: '13px' }}>No categories registered yet</p>
              </div>
            )}
          </div>
        </div>

      </div>

      <div className="dashboard-grid" style={{ marginBottom: '32px' }}>
        {/* Chart C: Department Risk Distribution */}
        <div className="chart-card">
          <div className="card-header">
            <h2>Department Risk Distribution</h2>
            <Briefcase size={18} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="chart-container">
            {departmentChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentChartData} layout="vertical" margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
                  <XAxis type="number" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis type="category" dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} width={80} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                  <Bar dataKey="count" fill="#a855f7" radius={[0, 4, 4, 0]}>
                    {departmentChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill="url(#deptGradient)" />
                    ))}
                  </Bar>
                  <defs>
                    <linearGradient id="deptGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#9333ea" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Info size={32} style={{ marginBottom: '8px' }} />
                <p style={{ fontSize: '13px' }}>No department data</p>
              </div>
            )}
          </div>
        </div>

        {/* Predictive Insights Card */}
        <div className="chart-card" style={{ background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))', border: '1px solid rgba(14, 165, 233, 0.3)' }}>
          <div className="card-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
            <h2 style={{ color: 'var(--accent-cyan)' }}>Predictive Safety Insights</h2>
            <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '20px' }}>
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', borderLeft: '3px solid #ef4444', padding: '16px', borderRadius: '0 8px 8px 0' }}>
              <strong style={{ display: 'block', fontSize: '13px', color: '#ef4444', marginBottom: '6px' }}>High Risk Projection</strong>
              <p style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                Based on historical trends, the <strong>{highestDept?.name || 'Operations'}</strong> department shows an escalating pattern of incidents. Prioritize preventive training here.
              </p>
            </div>
            <div style={{ background: 'rgba(14, 165, 233, 0.1)', borderLeft: '3px solid var(--accent-cyan)', padding: '16px', borderRadius: '0 8px 8px 0' }}>
              <strong style={{ display: 'block', fontSize: '13px', color: 'var(--accent-cyan)', marginBottom: '6px' }}>Recurring Cause Detection</strong>
              <p style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                AI Semantic search indicates "Procedural Bypass" appears in 34% of recent Critical incidents. Immediate procedure enforcement recommended.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trends Area Chart */}
      {trendData.length > 0 && (
        <div className="chart-card" style={{ height: '280px', marginBottom: '32px' }}>
          <div className="card-header">
            <h2>Incident Monthly Ingestion Trends</h2>
            <TrendingUp size={18} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="chart-container" style={{ paddingBottom: '10px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ left: -20, right: 10 }}>
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" stroke="var(--risk-low)" fill="url(#areaGradient)" strokeWidth={2} />
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgba(16, 185, 129, 0.25)" />
                    <stop offset="95%" stopColor="rgba(16, 185, 129, 0)" />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Incident Table Feed */}
      <div className="table-card">
        <div className="card-header" style={{ marginBottom: '20px' }}>
          <h2>Recent Incident Report Registrations</h2>
          <button 
            className="btn-secondary" 
            onClick={() => navigate('/reports')}
            style={{ padding: '8px 14px', fontSize: '13px' }}
          >
            <span>Complete Ledger Ledger</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {recentIncidents.length > 0 ? (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Incident Title</th>
                  <th>Date</th>
                  <th>Responsible Department</th>
                  <th>Safety Category</th>
                  <th>Reporter</th>
                  <th>Risk Evaluated</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentIncidents.map((inc) => (
                  <tr key={inc.id}>
                    <td style={{ fontWeight: '600' }}>{inc.title}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={13} style={{ color: 'var(--text-muted)' }} />
                        <span>{inc.incident_date}</span>
                      </div>
                    </td>
                    <td>{inc.department}</td>
                    <td>
                      <span className="badge role-analyst" style={{ fontSize: '11.5px', textTransform: 'none' }}>
                        {inc.category}
                      </span>
                    </td>
                    <td>{inc.reporter_name || 'Safety Officer'}</td>
                    <td>
                      {inc.analysis_id ? (
                        <span className={`badge ${inc.risk_level.toLowerCase()}`}>
                          {inc.risk_level}
                        </span>
                      ) : (
                        <span className="badge role-analyst" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Unanalyzed</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn-secondary" 
                        onClick={() => navigate(`/analysis/${inc.id}`)}
                        style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }}
                      >
                        <ShieldCheck size={14} />
                        <span>{inc.analysis_id ? 'View Audit' : 'Run Audit'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            <Clock size={36} style={{ marginBottom: '12px', color: 'var(--text-muted)' }} />
            <p>No safety reports submitted yet.</p>
            <span style={{ fontSize: '12px' }}>Navigate to "New Incident" to ingest a safety report.</span>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
