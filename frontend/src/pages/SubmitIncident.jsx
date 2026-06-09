import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FileWarning, 
  UploadCloud, 
  FileText, 
  Trash2, 
  AlertTriangle, 
  CheckCircle, 
  Calendar, 
  MapPin, 
  Layers, 
  Briefcase, 
  Sparkles, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const SubmitIncident = () => {
  // Form fields
  const [title, setTitle] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [location, setLocation] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('Accident');
  const [description, setDescription] = useState('');

  // States
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null); // stores submitted incident detail
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const { authFetch, API_URL } = useAuth();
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

  // Drag Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileParsing(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileParsing(e.target.files[0]);
    }
  };

  // Upload and Parse File Text
  const handleFileParsing = async (selectedFile) => {
    const allowedExtensions = ['txt', 'pdf', 'docx'];
    const fileExt = selectedFile.name.split('.').pop().toLowerCase();
    
    if (!allowedExtensions.includes(fileExt)) {
      setError('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    setFile(selectedFile);
    setError('');
    setUploading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // Custom content-type exclusion is required to let fetch boundary compile
      const response = await authFetch(`${API_URL}/incidents/extract-text`, {
        method: 'POST',
        headers: {
          // Do NOT set Content-Type header; fetch handles it with boundaries
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to extract text from document');
      }

      if (data.text) {
        setDescription(data.text);
      }
    } catch (err) {
      setError(err.message || 'File processing failed.');
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setError('');
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !incidentDate || !location || !department || !category || !description) {
      setError('Please fill in all incident report details.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const response = await authFetch(`${API_URL}/incidents`, {
        method: 'POST',
        body: JSON.stringify({
          title,
          incident_date: incidentDate,
          location,
          department,
          category,
          description
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to register incident report.');
      }

      setSuccessData(data.incident);
    } catch (err) {
      setError(err.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  // SUCCESS CONFIRMATION PANEL
  if (successData) {
    return (
      <div className="form-card animate-fade-in" style={{ textAlign: 'center', padding: '48px 32px' }}>
        <div style={{ display: 'inline-flex', padding: '20px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', color: '#10b981', marginBottom: '24px', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
          <CheckCircle size={48} />
        </div>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '10px' }}>Incident Intake Registered</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto 36px', fontSize: '15px', lineHeight: '1.6' }}>
          Incident report <strong>"{successData.title}"</strong> has been successfully logged under ID #{successData.id} in our MySQL system database and is queued for structural security analysis.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button 
            className="btn-primary" 
            style={{ padding: '14px 28px', borderRadius: '10px', fontSize: '15px' }}
            onClick={() => navigate(`/analysis/${successData.id}`)}
          >
            <Sparkles size={18} />
            <span>Generate AI Safety Analysis</span>
            <ArrowRight size={16} />
          </button>
          
          <button 
            className="btn-secondary"
            style={{ padding: '14px 28px', borderRadius: '10px', fontSize: '15px' }}
            onClick={() => navigate('/reports')}
          >
            <ShieldCheck size={18} />
            <span>View Reports Ledger</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="form-card animate-fade-in">
      <div className="card-header" style={{ marginBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>New Incident Report Intake</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Submit an accident, near miss, or safety report manually or upload report files to auto-extract text details.
          </p>
        </div>
      </div>

      {error && (
        <div className="auth-error-banner" style={{ marginBottom: '28px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-form" style={{ maxWidth: '100%' }}>
        <div className="form-grid">
          {/* Title */}
          <div className="form-group">
            <label htmlFor="title">Incident Title</label>
            <div className="input-icon-wrapper">
              <FileWarning size={18} className="input-icon" />
              <input
                id="title"
                type="text"
                placeholder="e.g. Chemical Spill in Warehouse C"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={submitting || uploading}
              />
            </div>
          </div>

          {/* Incident Date */}
          <div className="form-group">
            <label htmlFor="date">Incident Date</label>
            <div className="input-icon-wrapper">
              <Calendar size={18} className="input-icon" />
              <input
                id="date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                required
                disabled={submitting || uploading}
              />
            </div>
          </div>
        </div>

        <div className="form-grid">
          {/* Location */}
          <div className="form-group">
            <label htmlFor="location">Incident Location</label>
            <div className="input-icon-wrapper">
              <MapPin size={18} className="input-icon" />
              <input
                id="location"
                type="text"
                placeholder="e.g. Loading Dock Section 4"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                disabled={submitting || uploading}
              />
            </div>
          </div>

          {/* Department */}
          <div className="form-group">
            <label htmlFor="department">Responsible Department</label>
            <div className="input-icon-wrapper">
              <Briefcase size={18} className="input-icon" />
              <select
                id="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
                disabled={submitting || uploading}
              >
                <option value="">Select Department...</option>
                {departments.map((dept, index) => (
                  <option key={index} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Category */}
          <div className="form-group">
            <label htmlFor="category">Safety Category</label>
            <div className="input-icon-wrapper">
              <Layers size={18} className="input-icon" />
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={submitting || uploading}
              >
                {categories.map((cat, index) => (
                  <option key={index} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* File upload zone */}
        <div className="form-group" style={{ marginBottom: '24px' }}>
          <label>File Upload Support (Extract PDF / DOCX / TXT)</label>
          
          {!file ? (
            <div 
              className={`file-upload-zone ${dragActive ? 'active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                accept=".txt,.pdf,.docx"
                onChange={handleFileChange}
                disabled={submitting || uploading}
              />
              <UploadCloud size={32} className="upload-icon" />
              <p style={{ fontWeight: '600', fontSize: '15px' }}>
                Drag and drop your incident report document here
              </p>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Supports PDF, DOCX, or Plain TXT files (Max 10MB)
              </span>
            </div>
          ) : (
            <div className="file-preview-box">
              <div className="file-details">
                <FileText size={20} style={{ color: 'var(--accent-cyan)' }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '14px' }}>{file.name}</strong>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {(file.size / 1024).toFixed(1)} KB • {uploading ? 'Processing text...' : 'Extracted'}
                  </span>
                </div>
              </div>
              <button 
                type="button" 
                className="btn-remove-file"
                onClick={removeFile}
                disabled={submitting || uploading}
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="form-group" style={{ marginBottom: '32px' }}>
          <div className="label-row">
            <label htmlFor="description">Detailed Incident Narrative</label>
            {uploading && <span style={{ fontSize: '12px', color: 'var(--accent-cyan)', fontWeight: '500' }}>Extracting text content...</span>}
          </div>
          <textarea
            id="description"
            className="input-icon-wrapper form-textarea"
            placeholder="Type or paste the complete narrative of the incident, contributing factors, immediate responses, etc. (Can be pre-filled by uploading a file above)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting || uploading}
            required
            style={{
              padding: '16px',
              fontFamily: 'var(--font-sans)',
              fontSize: '15px',
              backgroundColor: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              width: '100%',
              minHeight: '200px'
            }}
          />
        </div>

        {/* Submit */}
        <button 
          type="submit" 
          className="btn-primary" 
          disabled={submitting || uploading}
          style={{ width: '100%', padding: '16px', borderRadius: '12px', justifyContent: 'center', fontSize: '16px' }}
        >
          {submitting ? (
            <span className="btn-loader-wrapper">
              <span className="spinner-mini"></span>
              <span>Registering Incident Details...</span>
            </span>
          ) : (
            <>
              <ShieldCheck size={20} />
              <span>Submit & Register Incident Report</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default SubmitIncident;
