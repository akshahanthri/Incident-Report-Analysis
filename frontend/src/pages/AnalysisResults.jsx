import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Copy, 
  Download, 
  Printer, 
  AlertTriangle, 
  ShieldAlert, 
  FileText, 
  Layers, 
  Wrench, 
  RotateCw, 
  CheckCircle,
  HelpCircle,
  Clock,
  MapPin,
  Briefcase,
  User,
  Activity,
  MessageSquare,
  Search,
  Percent,
  BrainCircuit,
  Eye
} from 'lucide-react';

import AIAssistant from '../components/AIAssistant';
import RelationshipGraph from '../components/RelationshipGraph';

const AnalysisResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch, API_URL } = useAuth();

  // State managers
  const [incident, setIncident] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Status strings for analysis loader cycle
  const analysisSteps = [
    'Establishing secure safety intelligence link...',
    'Ingesting and parsing incident narrative report...',
    'Deconstructing sequences & identifying Root Causes...',
    'Extracting procedural and behavior Contributing Factors...',
    'Synthesizing immediate Corrective & long-term Preventive actions...',
    'Evaluating Risk Assessment matrix & compiling recommendations...'
  ];

  // Fetch Incident details on mount
  const fetchIncidentDetails = async () => {
    try {
      const response = await authFetch(`${API_URL}/incidents/${id}`);
      const data = await response.json();

      if (response.ok && data.incident) {
        setIncident(data.incident);
        if (data.incident.analysis_id) {
          // Analysis already exists! Map properties
          setAnalysis({
            model_used: data.incident.model_used,
            executive_summary: data.incident.executive_summary,
            root_causes: typeof data.incident.root_causes === 'string' ? JSON.parse(data.incident.root_causes) : data.incident.root_causes,
            contributing_factors: typeof data.incident.contributing_factors === 'string' ? JSON.parse(data.incident.contributing_factors) : data.incident.contributing_factors,
            corrective_actions: typeof data.incident.corrective_actions === 'string' ? JSON.parse(data.incident.corrective_actions) : data.incident.corrective_actions,
            preventive_measures: typeof data.incident.preventive_measures === 'string' ? JSON.parse(data.incident.preventive_measures) : data.incident.preventive_measures,
            recommendations: typeof data.incident.recommendations === 'string' ? JSON.parse(data.incident.recommendations) : data.incident.recommendations,
            risk_level: data.incident.risk_level,
            reasoning_trace: typeof data.incident.reasoning_trace === 'string' ? JSON.parse(data.incident.reasoning_trace) : data.incident.reasoning_trace,
            evidence_extractions: typeof data.incident.evidence_extractions === 'string' ? JSON.parse(data.incident.evidence_extractions) : data.incident.evidence_extractions,
            confidence_scores: typeof data.incident.confidence_scores === 'string' ? JSON.parse(data.incident.confidence_scores) : data.incident.confidence_scores,
            safety_score: data.incident.safety_score,
            risk_explanation: data.incident.risk_explanation,
            created_at: data.incident.created_at
          });
        }
      } else {
        setError(data.error?.message || 'Incident details not found');
      }
    } catch (err) {
      setError('Connection failure loading incident report details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidentDetails();
  }, [id]);

  // Handle Analysis Progress Step Cycle
  useEffect(() => {
    let interval;
    if (analyzing) {
      setAnalysisStep(0);
      interval = setInterval(() => {
        setAnalysisStep(prev => (prev < analysisSteps.length - 1 ? prev + 1 : prev));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [analyzing]);

  // Execute GenAI analysis trigger
  const runAIAnalysis = async () => {
    setError('');
    setAnalyzing(true);

    try {
      const response = await authFetch(`${API_URL}/analyze`, {
        method: 'POST',
        body: JSON.stringify({ incident_id: id })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to complete safety AI analysis.');
      }

      setAnalysis(data.analysis);
      
      // Update incident details state to link analysis_id
      setIncident(prev => ({
        ...prev,
        analysis_id: 1 // mock positive value to trigger analyzed UI states
      }));
    } catch (err) {
      setError(err.message || 'AI Safety Analysis encountered a critical failure.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Utilities - Copy Report
  const copyToClipboard = () => {
    if (!incident || !analysis) return;

    const reportText = `
=========================================
SAFETY INCIDENT REPORT & AI ANALYSIS
=========================================
Incident ID: #${incident.id}
Title: ${incident.title}
Date of Incident: ${incident.incident_date}
Category: ${incident.category}
Location: ${incident.location}
Department: ${incident.department}
Reporter: ${incident.reporter_name || 'System Safety Officer'}

-----------------------------------------
1. EXECUTIVE SUMMARY
-----------------------------------------
${analysis.executive_summary}

-----------------------------------------
2. RISK LEVEL ASSESSMENT: ${analysis.risk_level.toUpperCase()}
-----------------------------------------

-----------------------------------------
3. ROOT CAUSE ANALYSIS
-----------------------------------------
${analysis.root_causes.map((rc, i) => `${i + 1}. ${rc}`).join('\n')}

-----------------------------------------
4. CONTRIBUTING FACTORS
-----------------------------------------
${analysis.contributing_factors.map((cf, i) => `${i + 1}. ${cf}`).join('\n')}

-----------------------------------------
5. IMMEDIATE CORRECTIVE ACTIONS
-----------------------------------------
${analysis.corrective_actions.map((ca, i) => `${i + 1}. ${ca}`).join('\n')}

-----------------------------------------
6. PREVENTIVE MEASURES (LONG-TERM)
-----------------------------------------
${analysis.preventive_measures.map((pm, i) => `${i + 1}. ${pm}`).join('\n')}

-----------------------------------------
7. STRATEGIC SAFETY RECOMMENDATIONS
-----------------------------------------
${analysis.recommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

=========================================
Engine Analysis Engine: ${analysis.model_used}
Generated: ${new Date(analysis.created_at).toLocaleString()}
=========================================
    `.trim();

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Utilities - Export JSON
  const exportJSON = () => {
    if (!incident || !analysis) return;
    
    const payload = {
      incident: {
        id: incident.id,
        title: incident.title,
        incident_date: incident.incident_date,
        category: incident.category,
        location: incident.location,
        department: incident.department
      },
      safety_analysis: analysis
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `incident_analysis_${incident.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Utilities - Print View
  const triggerPrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="form-card" style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error && !incident) {
    return (
      <div className="form-card text-center" style={{ padding: '40px' }}>
        <AlertTriangle size={48} style={{ color: '#ef4444', marginBottom: '16px' }} />
        <h2>Incident Report Query Error</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{error}</p>
        <button className="btn-secondary" onClick={() => navigate('/reports')}>
          Back to Reports Ledger
        </button>
      </div>
    );
  }

  // ANALYZING LOADER OVERLAY
  if (analyzing) {
    return (
      <div className="form-card animate-fade-in" style={{ textAlign: 'center', padding: '80px 40px' }}>
        <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 36px' }}>
          <div className="spinner" style={{ width: '100px', height: '100px', borderThickness: '6px' }}></div>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--accent-cyan)' }}>
            <Sparkles size={36} className="status-pulse" style={{ animationDuration: '1.2s' }} />
          </div>
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '12px' }}>AI Safety Engine Running</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', maxWidth: '480px', margin: '0 auto 16px' }}>
          Parsing safety narratives, cross-referencing organizational guidelines, and modeling preventive workflows.
        </p>
        <div style={{ display: 'inline-flex', padding: '8px 16px', background: 'rgba(14, 165, 233, 0.08)', border: '1px solid rgba(14, 165, 233, 0.25)', borderRadius: '30px', color: 'var(--accent-cyan)', fontSize: '13px', fontWeight: '600', minWidth: '320px', justifyContent: 'center' }}>
          <RotateCw size={14} className="spinner-mini" style={{ marginRight: '8px' }} />
          <span>{analysisSteps[analysisStep]}</span>
        </div>
      </div>
    );
  }

  // STATE A: AWAITING AI SAFETY ANALYSIS RUN
  if (incident && !analysis) {
    return (
      <div className="form-card animate-fade-in" style={{ padding: '36px' }}>
        <div className="card-header" style={{ marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '700' }}>AI Incident Safety Assessment</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
              Report registered under ID #{incident.id}. Run generative AI models to construct structural analysis reports.
            </p>
          </div>
        </div>

        {error && (
          <div className="auth-error-banner" style={{ marginBottom: '24px' }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Incident Summary Card */}
        <div className="form-card" style={{ background: 'rgba(15,23,42,0.3)', border: '1px solid rgba(255,255,255,0.02)', padding: '24px', marginBottom: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>{incident.title}</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} />
              <span>Date: {incident.incident_date}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} />
              <span>Location: {incident.location}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={16} />
              <span>Dept: {incident.department}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={16} />
              <span>Reporter: {incident.reporter_name || 'System Safety Officer'}</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '16px' }}>
            <span style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '6px' }}>Report Ingested Narrative</span>
            <p style={{ fontSize: '14.5px', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{incident.description}</p>
          </div>
        </div>

        {/* Start Analysis Trigger */}
        <div style={{ textAlign: 'center' }}>
          <button 
            className="btn-primary" 
            onClick={runAIAnalysis}
            style={{ padding: '16px 36px', fontSize: '16px', borderRadius: '12px', display: 'inline-flex' }}
          >
            <Sparkles size={20} />
            <span>Generate Generative AI Safety Report</span>
          </button>
        </div>
      </div>
    );
  }

  // STATE B: RENDERING COMPLETED INCIDENT AI ANALYSIS
  return (
    <div className="analysis-viewport animate-fade-in">
      
      {/* Dynamic Print & Control Toolbar */}
      <div className="analysis-header-card print-hide">
        <div className="analysis-header-meta">
          <h2>AI Safety Report - Incident #{incident.id}</h2>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Safety audit analyzed via {analysis.model_used} model engine on {new Date(analysis.created_at).toLocaleDateString()}
          </span>
        </div>
        <div className="analysis-header-actions">
          <button className="btn-secondary" onClick={copyToClipboard}>
            <Copy size={16} />
            <span>{copied ? 'Copied!' : 'Copy Raw Text'}</span>
          </button>
          
          <button className="btn-secondary" onClick={exportJSON}>
            <Download size={16} />
            <span>Export JSON</span>
          </button>

          <button className="btn-primary" onClick={triggerPrint}>
            <Printer size={16} />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="auth-error-banner print-hide" style={{ marginBottom: '24px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Primary Risk Matrix Assessment Header Block */}
      <div 
        className="form-card" 
        style={{ 
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: `1px solid ${
            analysis.risk_level === 'Critical' ? 'rgba(239, 68, 68, 0.4)' :
            analysis.risk_level === 'High' ? 'rgba(249, 115, 22, 0.4)' :
            analysis.risk_level === 'Medium' ? 'rgba(234, 179, 8, 0.4)' :
            'rgba(16, 185, 129, 0.4)'
          }`,
          boxShadow: `0 0 35px ${
            analysis.risk_level === 'Critical' ? 'rgba(239, 68, 68, 0.1)' :
            analysis.risk_level === 'High' ? 'rgba(249, 115, 22, 0.1)' :
            analysis.risk_level === 'Medium' ? 'rgba(234, 179, 8, 0.05)' :
            'rgba(16, 185, 129, 0.05)'
          }`,
          padding: '32px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '24px'
        }}
      >
        <div style={{ flex: 1, minWidth: '280px' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.05em' }}>Incident Title Ledger</span>
          <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '14px', color: 'white' }}>{incident.title}</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
            <div>Date: <strong style={{ color: 'white' }}>{incident.incident_date}</strong></div>
            <div>Location: <strong style={{ color: 'white' }}>{incident.location}</strong></div>
            <div>Category: <strong style={{ color: 'white' }}>{incident.category}</strong></div>
            <div>Department: <strong style={{ color: 'white' }}>{incident.department}</strong></div>
          </div>
        </div>

        <div style={{ textAlign: 'center', background: 'rgba(0,0,0,0.25)', padding: '20px 32px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
          <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: '600', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>Evaluated Risk Matrix</span>
          <span className={`badge ${analysis.risk_level.toLowerCase()}`} style={{ fontSize: '20px', padding: '6px 20px', fontWeight: '800', display: 'inline-block' }}>
            {analysis.risk_level} Risk
          </span>
        </div>
      </div>

      {/* XAI: Overall Safety Score & Confidence Bar */}
      {analysis.safety_score !== undefined && (
        <div className="form-card animate-fade-in" style={{ marginBottom: '28px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: `conic-gradient(var(--accent-cyan) ${analysis.safety_score}%, transparent 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '800' }}>
                  {analysis.safety_score}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600' }}>Overall Safety Score</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>AI computed safety rating based on severity and preventability.</p>
              </div>
            </div>

            {analysis.confidence_scores && (
              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                <div className="confidence-metric">
                  <span className="metric-label">RCA Confidence</span>
                  <span className="metric-value">{analysis.confidence_scores.root_causes || 90}%</span>
                </div>
                <div className="confidence-metric">
                  <span className="metric-label">Risk Confidence</span>
                  <span className="metric-value">{analysis.confidence_scores.risk_level || 95}%</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Structured Multi-Card Detailed Safety Reports */}
      <div className="analysis-grid">
        
        {/* Executive Summary (Full Width in Grid) */}
        <div className="analysis-card" style={{ gridColumn: '1 / -1' }}>
          <div className="analysis-card-title cyan">
            <FileText size={18} />
            <span>Executive Safety Summary</span>
          </div>
          <p style={{ fontSize: '15px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
            {analysis.executive_summary}
          </p>
          {analysis.risk_explanation && (
            <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(0,0,0,0.2)', borderLeft: '3px solid var(--accent-cyan)', borderRadius: '0 8px 8px 0' }}>
              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--accent-cyan)' }}>Explainable AI Risk Justification:</strong>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{analysis.risk_explanation}</p>
            </div>
          )}
        </div>

        {/* XAI: Reasoning Trace */}
        {analysis.reasoning_trace && analysis.reasoning_trace.length > 0 && (
          <div className="analysis-card" style={{ gridColumn: '1 / -1' }}>
            <div className="analysis-card-title purple">
              <BrainCircuit size={18} />
              <span>AI Reasoning Trace</span>
            </div>
            <div className="reasoning-timeline">
              {analysis.reasoning_trace.map((step, idx) => (
                <div key={idx} className="reasoning-step">
                  <div className="step-marker">{idx + 1}</div>
                  <p>{step}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Root Causes */}
        <div className="analysis-card">
          <div className="analysis-card-title red">
            <ShieldAlert size={18} />
            <span>Root Cause Analysis (RCA)</span>
          </div>
          <ul className="analysis-list">
            {analysis.root_causes?.map((rc, idx) => (
              <li key={idx}>{rc}</li>
            ))}
          </ul>
        </div>

        {/* Contributing Factors */}
        <div className="analysis-card">
          <div className="analysis-card-title orange">
            <AlertTriangle size={18} />
            <span>Contributing Safety Factors</span>
          </div>
          <ul className="analysis-list">
            {analysis.contributing_factors?.map((cf, idx) => (
              <li key={idx}>{cf}</li>
            ))}
          </ul>
        </div>

        {/* Corrective Actions */}
        <div className="analysis-card">
          <div className="analysis-card-title yellow">
            <Wrench size={18} />
            <span>Immediate Corrective Actions</span>
          </div>
          <ul className="analysis-list">
            {analysis.corrective_actions?.map((ca, idx) => (
              <li key={idx}>{ca}</li>
            ))}
          </ul>
        </div>

        {/* Preventive Measures */}
        <div className="analysis-card">
          <div className="analysis-card-title green">
            <CheckCircle size={18} />
            <span>Long-term Preventive Measures</span>
          </div>
          <ul className="analysis-list">
            {analysis.preventive_measures?.map((pm, idx) => (
              <li key={idx}>{pm}</li>
            ))}
          </ul>
        </div>

        {/* XAI: Evidence Extraction */}
        {analysis.evidence_extractions && analysis.evidence_extractions.length > 0 && (
          <div className="analysis-card" style={{ gridColumn: '1 / -1' }}>
            <div className="analysis-card-title cyan">
              <Eye size={18} />
              <span>Evidence Extraction</span>
            </div>
            <div className="evidence-list">
              {analysis.evidence_extractions.map((ev, idx) => (
                <div key={idx} className="evidence-item">
                  <strong>Finding:</strong> <span>{ev.finding}</span>
                  <div className="exact-quote">
                    <em>"{ev.exact_sentence}"</em>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safety Recommendations (Full Width in Grid) */}
        <div className="analysis-card" style={{ gridColumn: '1 / -1' }}>
          <div className="analysis-card-title cyan">
            <Sparkles size={18} />
            <span>Strategic Specialist Recommendations</span>
          </div>
          <ul className="analysis-list">
            {analysis.recommendations?.map((rec, idx) => (
              <li key={idx}>{rec}</li>
            ))}
          </ul>
        </div>

      </div>

      <div style={{ marginTop: '40px', marginBottom: '20px' }}>
        <RelationshipGraph analysis={analysis} />
      </div>

      <div style={{ marginTop: '40px', marginBottom: '40px' }}>
        <AIAssistant incidentId={incident.id} />
      </div>

      {/* Custom print CSS styles specifically injected on this page */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            font-size: 12pt !important;
          }
          .sidebar, .top-navbar, .print-hide, .navbar-title, .navbar-system-status {
            display: none !important;
          }
          .main-viewport {
            margin-left: 0 !important;
            padding: 0 !important;
          }
          .page-content {
            padding: 0 !important;
            max-width: 100% !important;
          }
          .form-card {
            background: none !important;
            border: 1px solid #ccc !important;
            color: black !important;
            box-shadow: none !important;
            margin-bottom: 20px !important;
            padding: 20px !important;
          }
          .analysis-card {
            background: none !important;
            border: 1px solid #ccc !important;
            color: black !important;
            box-shadow: none !important;
            margin-bottom: 20px !important;
            page-break-inside: avoid !important;
          }
          .analysis-grid {
            display: block !important;
          }
          .analysis-card-title {
            color: black !important;
            border-bottom: 1px solid #ccc !important;
            font-weight: bold !important;
          }
          .badge {
            border: 1px solid black !important;
            background: none !important;
            color: black !important;
          }
          h2, h3, p, li {
            color: black !important;
          }
        }
      `}</style>
      
    </div>
  );
};

export default AnalysisResults;
