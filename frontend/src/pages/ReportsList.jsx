import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  Layers, 
  Briefcase, 
  ShieldCheck, 
  Edit, 
  Trash2, 
  X, 
  Save, 
  AlertTriangle,
  ArrowUpDown,
  ChevronDown,
  Info
} from 'lucide-react';

const ReportsList = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter state variables
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [department, setDepartment] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sorting state variables
  const [sortBy, setSortBy] = useState('incident_date');
  const [sortOrder, setSortOrder] = useState('DESC');

  // Edit Modal State
  const [editingIncident, setEditingIncident] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editCat, setEditCat] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const { authFetch, API_URL, user } = useAuth();
  const navigate = useNavigate();

  // Departments List
  const departments = [
    'Operations & Production',
    'Logistics & Warehousing',
    'Engineering & Maintenance',
    'Quality Assurance',
    'Health, Safety & Environment (HSE)',
    'Human Resources & Facilities',
    'Administration & Corporate'
  ];

  // Incident Categories
  const categories = [
    'Accident',
    'Near Miss',
    'Injury',
    'Equipment Failure',
    'Environmental Incident',
    'Fire Incident'
  ];

  // Fetch Incidents based on Search, Filters & Sorting
  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (category) queryParams.append('category', category);
      if (department) queryParams.append('department', department);
      if (riskLevel) queryParams.append('risk_level', riskLevel);
      if (startDate) queryParams.append('start_date', startDate);
      if (endDate) queryParams.append('end_date', endDate);
      
      queryParams.append('sort_by', sortBy);
      queryParams.append('sort_order', sortOrder);

      const response = await authFetch(`${API_URL}/incidents?${queryParams.toString()}`);
      const data = await response.json();

      if (response.ok && data.incidents) {
        setIncidents(data.incidents);
      } else {
        setError(data.error?.message || 'Failed to load safety incidents ledger');
      }
    } catch (err) {
      setError('Connection failure communicating with ledger API.');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters/sorting changes
  useEffect(() => {
    fetchIncidents();
  }, [category, department, riskLevel, startDate, endDate, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchIncidents();
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setDepartment('');
    setRiskLevel('');
    setStartDate('');
    setEndDate('');
    setSortBy('incident_date');
    setSortOrder('DESC');
    // Re-fetch will trigger automatically due to state changes if they differ
  };

  // Toggle Sorting column
  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(field);
      setSortOrder('DESC');
    }
  };

  // Trigger Delete Incident
  const handleDelete = async (id, title) => {
    if (!window.confirm(`WARNING: Are you absolutely sure you want to permanently delete incident report "${title}" (ID: ${id})?\nAll safety analysis associated with this report will be deleted.`)) {
      return;
    }

    try {
      const response = await authFetch(`${API_URL}/incidents/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Deletion failed');
      }

      // Remove from local array state
      setIncidents(prev => prev.filter(inc => inc.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete incident report.');
    }
  };

  // Trigger Edit Modal Open
  const openEditModal = (inc) => {
    setEditingIncident(inc);
    setEditTitle(inc.title);
    
    // Format date string to match YYYY-MM-DD for date inputs
    const rawDate = new Date(inc.incident_date);
    const yyyy = rawDate.getFullYear();
    const mm = String(rawDate.getMonth() + 1).padStart(2, '0');
    const dd = String(rawDate.getDate()).padStart(2, '0');
    setEditDate(`${yyyy}-${mm}-${dd}`);
    
    setEditLocation(inc.location);
    setEditDept(inc.department);
    setEditCat(inc.category);
    setEditDesc(inc.description);
    setEditError('');
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');
    setSavingEdit(true);

    try {
      const response = await authFetch(`${API_URL}/incidents/${editingIncident.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editTitle,
          incident_date: editDate,
          location: editLocation,
          department: editDept,
          category: editCat,
          description: editDesc
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to save modifications');
      }

      // Update local array state dynamically without reloading
      setIncidents(prev => prev.map(inc => {
        if (inc.id === editingIncident.id) {
          return {
            ...inc,
            title: editTitle,
            incident_date: editDate,
            location: editLocation,
            department: editDept,
            category: editCat,
            description: editDesc
          };
        }
        return inc;
      }));

      // Close modal
      setEditingIncident(null);
    } catch (err) {
      setEditError(err.message || 'Saving modifications failed.');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="reports-ledger-viewport animate-fade-in">
      
      {/* 1. Header Toolbar */}
      <div className="card-header" style={{ marginBottom: '28px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Safety Incidents Ledger</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', marginTop: '4px' }}>
            Comprehensive register of all safety events, near misses, injuries, and integrated AI analyses.
          </p>
        </div>
      </div>

      {error && (
        <div className="auth-error-banner" style={{ marginBottom: '24px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Advanced Multi-Filter Panel Card */}
      <div className="form-card" style={{ padding: '24px', marginBottom: '28px', background: 'rgba(15,23,42,0.4)', borderColor: 'rgba(255,255,255,0.03)' }}>
        
        {/* Search form */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <div className="input-icon-wrapper" style={{ flex: 1 }}>
            <Search size={18} className="input-icon" />
            <input
              type="text"
              placeholder="Search by report title, locations, or incident narrative keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ padding: '0 24px', borderRadius: '10px' }}>
            Search Ledger
          </button>
        </form>

        {/* Filters Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', alignItems: 'end' }}>
          
          {/* Department Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '11px' }}>Department</label>
            <div className="input-icon-wrapper">
              <Briefcase size={14} className="input-icon" />
              <select value={department} onChange={(e) => setDepartment(e.target.value)} style={{ padding: '10px 10px 10px 34px', fontSize: '13.5px' }}>
                <option value="">All Departments</option>
                {departments.map((dept, idx) => (
                  <option key={idx} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '11px' }}>Category</label>
            <div className="input-icon-wrapper">
              <Layers size={14} className="input-icon" />
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '10px 10px 10px 34px', fontSize: '13.5px' }}>
                <option value="">All Categories</option>
                {categories.map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Risk Level Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '11px' }}>AI Risk Assessment</label>
            <div className="input-icon-wrapper">
              <ShieldCheck size={14} className="input-icon" />
              <select value={riskLevel} onChange={(e) => setRiskLevel(e.target.value)} style={{ padding: '10px 10px 10px 34px', fontSize: '13.5px' }}>
                <option value="">All Risk Levels</option>
                <option value="Low">Low Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="High">High Risk</option>
                <option value="Critical">Critical Risk</option>
              </select>
            </div>
          </div>

          {/* Start Date */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '11px' }}>Ingestion Start Date</label>
            <div className="input-icon-wrapper">
              <Calendar size={14} className="input-icon" />
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)} 
                style={{ padding: '10px 10px 10px 34px', fontSize: '13px' }}
              />
            </div>
          </div>

          {/* End Date */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: '11px' }}>Ingestion End Date</label>
            <div className="input-icon-wrapper">
              <Calendar size={14} className="input-icon" />
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)} 
                style={{ padding: '10px 10px 10px 34px', fontSize: '13px' }}
              />
            </div>
          </div>

          {/* Clear Filters */}
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={clearFilters}
            style={{ padding: '12px 14px', borderRadius: '10px', height: '42px', fontSize: '13px', justifyContent: 'center' }}
          >
            Clear Filters
          </button>

        </div>
      </div>

      {/* 3. Main Data Ledger Table Card */}
      <div className="table-card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div className="spinner"></div>
          </div>
        ) : incidents.length > 0 ? (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('title')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Report Title</span>
                      <ArrowUpDown size={12} style={{ color: sortBy === 'title' ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                    </div>
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('incident_date')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Date</span>
                      <ArrowUpDown size={12} style={{ color: sortBy === 'incident_date' ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                    </div>
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('department')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Department</span>
                      <ArrowUpDown size={12} style={{ color: sortBy === 'department' ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                    </div>
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('category')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Category</span>
                      <ArrowUpDown size={12} style={{ color: sortBy === 'category' ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                    </div>
                  </th>
                  <th>Reporter</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('risk_level')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>Risk Matrix</span>
                      <ArrowUpDown size={12} style={{ color: sortBy === 'risk_level' ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                    </div>
                  </th>
                  <th style={{ textAlign: 'right' }}>Management Controls</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr key={inc.id}>
                    <td style={{ fontWeight: '600', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {inc.title}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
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
                    <td>{inc.reporter_name || 'System Safety Officer'}</td>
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
                      <div style={{ display: 'inline-flex', gap: '8px', flexWrap: 'nowrap' }}>
                        <button 
                          className="btn-secondary" 
                          onClick={() => navigate(`/analysis/${inc.id}`)}
                          style={{ padding: '6px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                        >
                          <ShieldCheck size={13} />
                          <span>{inc.analysis_id ? 'View Audit' : 'Analyze'}</span>
                        </button>
                        
                        {(user.role === 'Admin' || user.role === 'Safety Officer') && (
                          <>
                            <button 
                              className="btn-secondary"
                              onClick={() => openEditModal(inc)}
                              style={{ padding: '6px', borderRadius: '6px', color: 'var(--accent-cyan)' }}
                            >
                              <Edit size={13} />
                            </button>
                            <button 
                              className="btn-secondary"
                              onClick={() => handleDelete(inc.id, inc.title)}
                              style={{ padding: '6px', borderRadius: '6px', color: '#f87171' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
            <Info size={36} style={{ marginBottom: '12px' }} />
            <p>No safety incidents match your query configurations.</p>
            <span style={{ fontSize: '12px' }}>Try relaxing search keywords or clearing active filters.</span>
          </div>
        )}
      </div>

      {/* 4. MODAL FOR INLINE REPORT EDITING */}
      {editingIncident && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="form-card animate-fade-in" style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.7)' }}>
            
            <div className="card-header" style={{ marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Modify Incident Report Details</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Incident ID: #{editingIncident.id}</span>
              </div>
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => setEditingIncident(null)}
                style={{ padding: '6px', borderRadius: '6px' }}
              >
                <X size={16} />
              </button>
            </div>

            {editError && (
              <div className="auth-error-banner" style={{ marginBottom: '20px' }}>
                <AlertTriangle size={18} />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="auth-form" style={{ maxWidth: '100%' }}>
              <div className="form-grid">
                
                {/* Title */}
                <div className="form-group">
                  <label htmlFor="edit-title">Incident Title</label>
                  <input
                    id="edit-title"
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    disabled={savingEdit}
                  />
                </div>

                {/* Date */}
                <div className="form-group">
                  <label htmlFor="edit-date">Incident Date</label>
                  <input
                    id="edit-date"
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    required
                    disabled={savingEdit}
                  />
                </div>

              </div>

              <div className="form-grid">
                
                {/* Location */}
                <div className="form-group">
                  <label htmlFor="edit-location">Location</label>
                  <input
                    id="edit-location"
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    required
                    disabled={savingEdit}
                  />
                </div>

                {/* Department */}
                <div className="form-group">
                  <label htmlFor="edit-dept">Responsible Department</label>
                  <select
                    id="edit-dept"
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    required
                    disabled={savingEdit}
                  >
                    {departments.map((dept, idx) => (
                      <option key={idx} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div className="form-group">
                  <label htmlFor="edit-cat">Safety Category</label>
                  <select
                    id="edit-cat"
                    value={editCat}
                    onChange={(e) => setEditCat(e.target.value)}
                    required
                    disabled={savingEdit}
                  >
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Description */}
              <div className="form-group" style={{ marginBottom: '28px' }}>
                <label htmlFor="edit-desc">Narrative Narrative</label>
                <textarea
                  id="edit-desc"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  required
                  disabled={savingEdit}
                  style={{
                    padding: '12px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '14.5px',
                    backgroundColor: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-primary)',
                    width: '100%',
                    minHeight: '120px',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setEditingIncident(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={savingEdit}
                >
                  {savingEdit ? (
                    <span className="btn-loader-wrapper">
                      <span className="spinner-mini"></span>
                      <span>Saving Changes...</span>
                    </span>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save Modifications</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ReportsList;
