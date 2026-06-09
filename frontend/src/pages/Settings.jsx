import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings as SettingsIcon, 
  Cpu, 
  Key, 
  Network, 
  Save, 
  AlertTriangle, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const Settings = () => {
  const [activeModel, setActiveModel] = useState('Gemini');
  const [ollamaEndpoint, setOllamaEndpoint] = useState('http://localhost:11434');
  const [geminiKey, setGeminiKey] = useState('');
  const [grokKey, setGrokKey] = useState('');

  // Configurations indicators from backend
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [grokConfigured, setGrokConfigured] = useState(false);

  // UI state variables
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { authFetch, API_URL, user } = useAuth();

  // Load Settings on Mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await authFetch(`${API_URL}/settings`);
        const data = await response.json();

        if (response.ok && data.settings) {
          setActiveModel(data.settings.active_model);
          setOllamaEndpoint(data.settings.ollama_endpoint || 'http://localhost:11434');
          setGeminiConfigured(data.settings.gemini_api_key_configured);
          setGrokConfigured(data.settings.grok_api_key_configured);
          
          if (data.settings.gemini_api_key_configured) setGeminiKey('••••••••••••••••••••••••••••••••');
          if (data.settings.grok_api_key_configured) setGrokKey('••••••••••••••••••••••••••••••••');
        } else {
          setError(data.error?.message || 'Failed to load system settings');
        }
      } catch (err) {
        setError('Failed to fetch settings from API.');
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === 'Admin') {
      fetchSettings();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Handle Save
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await authFetch(`${API_URL}/settings`, {
        method: 'PUT',
        body: JSON.stringify({
          active_model: activeModel,
          ollama_endpoint: ollamaEndpoint,
          gemini_api_key: geminiKey,
          grok_api_key: grokKey
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to save configuration settings');
      }

      setSuccess('Safety engine configurations updated successfully.');
      setGeminiConfigured(data.settings.gemini_api_key_configured);
      setGrokConfigured(data.settings.grok_api_key_configured);
      
      if (data.settings.gemini_api_key_configured) setGeminiKey('••••••••••••••••••••••••••••••••');
      if (data.settings.grok_api_key_configured) setGrokKey('••••••••••••••••••••••••••••••••');
    } catch (err) {
      setError(err.message || 'Saving failed.');
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== 'Admin') {
    return (
      <div className="unauthorized-container">
        <h2>Administrator Access Required</h2>
        <p>You must possess Admin level security credentials to view system settings.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="form-card" style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="form-card animate-fade-in" style={{ padding: '32px' }}>
      <div className="card-header" style={{ marginBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '700' }}>AI Analysis Engine Configuration</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Select your active Large Language Model engine provider and manage secure access credential tokens.
          </p>
        </div>
      </div>

      {error && (
        <div className="auth-error-banner" style={{ marginBottom: '24px' }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="auth-error-banner" style={{ marginBottom: '24px', backgroundColor: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.3)', color: '#a7f3d0' }}>
          <CheckCircle size={18} style={{ color: '#10b981' }} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="auth-form" style={{ maxWidth: '100%' }}>
        
        {/* Model Selection */}
        <div className="form-group" style={{ marginBottom: '28px' }}>
          <label htmlFor="active-model">Active Analysis Engine Provider</label>
          <div className="input-icon-wrapper">
            <Cpu size={18} className="input-icon" />
            <select
              id="active-model"
              value={activeModel}
              onChange={(e) => setActiveModel(e.target.value)}
              disabled={saving}
              required
            >
              <option value="Gemini">Gemini API (Recommended - Fast & Secure JSON)</option>
              <option value="Grok">Grok API (Advanced Root-Cause Reasoning)</option>
              <option value="Ollama">Ollama (Local Offline Deployment Models)</option>
            </select>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
            {activeModel === 'Gemini' && 'Uses Google Gemini 1.5 Flash. Requires a valid Gemini API Key.'}
            {activeModel === 'Grok' && 'Uses x.ai Grok 1.5. Requires a valid Grok API Key.'}
            {activeModel === 'Ollama' && 'Uses local network instances (e.g. Llama3, Mistral, DeepSeek) with native JSON schemas. No API Key required.'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginBottom: '32px' }}>
          
          {/* Gemini API Key */}
          <div className="form-card" style={{ background: 'rgba(15, 23, 42, 0.2)', border: '1px solid rgba(255,255,255,0.03)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={16} style={{ color: 'var(--accent-cyan)' }} />
              <span>Gemini API Credentials</span>
              {geminiConfigured && <span className="badge low" style={{ fontSize: '10px', padding: '2px 8px' }}>Configured</span>}
            </h3>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <div className="input-icon-wrapper">
                <Key size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder={geminiConfigured ? "••••••••••••••••" : "Paste your Gemini API key (e.g. AIzaSy...)"}
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>
          </div>

          {/* Grok API Key */}
          <div className="form-card" style={{ background: 'rgba(15, 23, 42, 0.2)', border: '1px solid rgba(255,255,255,0.03)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={16} style={{ color: 'var(--accent-cyan)' }} />
              <span>Grok API Credentials</span>
              {grokConfigured && <span className="badge low" style={{ fontSize: '10px', padding: '2px 8px' }}>Configured</span>}
            </h3>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <div className="input-icon-wrapper">
                <Key size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder={grokConfigured ? "••••••••••••••••" : "Paste your Grok API key (e.g. xai-...)"}
                  value={grokKey}
                  onChange={(e) => setGrokKey(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>
          </div>

          {/* Ollama Endpoint */}
          <div className="form-card" style={{ background: 'rgba(15, 23, 42, 0.2)', border: '1px solid rgba(255,255,255,0.03)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Network size={16} style={{ color: 'var(--accent-cyan)' }} />
              <span>Local Ollama Endpoint Configuration</span>
            </h3>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <div className="input-icon-wrapper">
                <Network size={18} className="input-icon" />
                <input
                  type="url"
                  placeholder="http://localhost:11434"
                  value={ollamaEndpoint}
                  onChange={(e) => setOllamaEndpoint(e.target.value)}
                  disabled={saving}
                  required
                />
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                Ensure Ollama is running locally and model is pre-pulled: <code>ollama pull llama3</code>
              </span>
            </div>
          </div>

        </div>

        {/* Save button */}
        <button
          type="submit"
          className="btn-primary"
          disabled={saving}
          style={{ padding: '14px 28px', fontSize: '15px', borderRadius: '10px', justifyContent: 'center' }}
        >
          {saving ? (
            <span className="btn-loader-wrapper">
              <span className="spinner-mini"></span>
              <span>Applying System Update...</span>
            </span>
          ) : (
            <>
              <Save size={18} />
              <span>Apply & Save Configuration</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default Settings;
