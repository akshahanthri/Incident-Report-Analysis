const { pool } = require('../config/db');
const LLMService = require('../services/llmService');

// 1. Execute AI Safety Analysis for a specific incident
exports.analyzeIncident = async (req, res, next) => {
  const { incident_id } = req.body;

  try {
    if (!incident_id) {
      return res.status(400).json({ error: { message: 'Incident ID is required for safety analysis' } });
    }

    // 1. Fetch the incident description and title
    const [incidents] = await pool.query('SELECT * FROM incidents WHERE id = ?', [incident_id]);
    if (incidents.length === 0) {
      return res.status(404).json({ error: { message: 'Incident report not found' } });
    }
    const incident = incidents[0];

    // 2. Fetch the active LLM settings
    const [settingsRows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    if (settingsRows.length === 0) {
      return res.status(500).json({ error: { message: 'System configuration settings not found' } });
    }
    const settings = settingsRows[0];
    const activeModel = settings.active_model;

    console.log(`Starting AI Safety Analysis for Incident: "${incident.title}" (ID: ${incident.id}) using active model: ${activeModel}`);

    let analysisResult;

    // 3. Call the appropriate LLM provider with fallback check on environment variables
    if (activeModel === 'Gemini') {
      const apiKey = settings.gemini_api_key || process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey.trim() === '') {
        return res.status(400).json({ error: { message: 'Gemini API Key is not configured. Please save a key in the Settings page.' } });
      }
      analysisResult = await LLMService.analyzeWithGemini(incident.description, apiKey);
      
    } else if (activeModel === 'Grok') {
      const apiKey = settings.grok_api_key || process.env.GROK_API_KEY;
      if (!apiKey || apiKey.trim() === '') {
        return res.status(400).json({ error: { message: 'Grok API Key is not configured. Please save a key in the Settings page.' } });
      }
      analysisResult = await LLMService.analyzeWithGrok(incident.description, apiKey);
      
    } else if (activeModel === 'Ollama') {
      const endpoint = settings.ollama_endpoint || process.env.OLLAMA_ENDPOINT || 'http://localhost:11434';
      // Default to llama3 model or similar pulled by user
      analysisResult = await LLMService.analyzeWithOllama(incident.description, endpoint, 'llama3');
    } else {
      return res.status(400).json({ error: { message: `Unsupported active analysis engine model '${activeModel}'` } });
    }

    // 4. Validate risk level
    const riskLevels = ['Low', 'Medium', 'High', 'Critical'];
    let riskLevel = analysisResult.risk_level;
    if (!riskLevels.includes(riskLevel)) {
      // Clean risk level names if the LLM returned it differently
      if (riskLevel && riskLevels.includes(riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1).toLowerCase())) {
        riskLevel = riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1).toLowerCase();
      } else {
        riskLevel = 'Low'; // Fallback default
      }
    }

    // 5. Store / Update analysis inside the database
    // stringify arrays before saving to JSON column types
    const executiveSummary = analysisResult.executive_summary || 'Analysis complete.';
    const rootCauses = JSON.stringify(analysisResult.root_causes || []);
    const contributingFactors = JSON.stringify(analysisResult.contributing_factors || []);
    const correctiveActions = JSON.stringify(analysisResult.corrective_actions || []);
    const preventiveMeasures = JSON.stringify(analysisResult.preventive_measures || []);
    const recommendations = JSON.stringify(analysisResult.recommendations || []);
    const reasoningTrace = JSON.stringify(analysisResult.reasoning_trace || []);
    const evidenceExtractions = JSON.stringify(analysisResult.evidence_extractions || []);
    const confidenceScores = JSON.stringify(analysisResult.confidence_scores || {});
    const safetyScore = analysisResult.safety_score || 0;
    const riskExplanation = analysisResult.risk_explanation || '';

    await pool.query(
      `INSERT INTO analyses 
        (incident_id, model_used, executive_summary, root_causes, contributing_factors, corrective_actions, preventive_measures, recommendations, risk_level, reasoning_trace, evidence_extractions, confidence_scores, safety_score, risk_explanation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        model_used = VALUES(model_used),
        executive_summary = VALUES(executive_summary),
        root_causes = VALUES(root_causes),
        contributing_factors = VALUES(contributing_factors),
        corrective_actions = VALUES(corrective_actions),
        preventive_measures = VALUES(preventive_measures),
        recommendations = VALUES(recommendations),
        risk_level = VALUES(risk_level),
        reasoning_trace = VALUES(reasoning_trace),
        evidence_extractions = VALUES(evidence_extractions),
        confidence_scores = VALUES(confidence_scores),
        safety_score = VALUES(safety_score),
        risk_explanation = VALUES(risk_explanation)`,
      [
        incident_id,
        activeModel,
        executiveSummary,
        rootCauses,
        contributingFactors,
        correctiveActions,
        preventiveMeasures,
        recommendations,
        riskLevel,
        reasoningTrace,
        evidenceExtractions,
        confidenceScores,
        safetyScore,
        riskExplanation
      ]
    );

    // 6. Log event in audit logs
    await pool.query(
      'INSERT INTO audit_logs (user_id, action) VALUES (?, ?)',
      [req.user.id, `Triggered safety AI analysis for: "${incident.title}" (ID: ${incident_id}) using ${activeModel}`]
    );

    return res.json({
      message: 'Safety AI analysis completed successfully',
      analysis: {
        incident_id,
        model_used: activeModel,
        executive_summary: executiveSummary,
        root_causes: analysisResult.root_causes || [],
        contributing_factors: analysisResult.contributing_factors || [],
        corrective_actions: analysisResult.corrective_actions || [],
        preventive_measures: analysisResult.preventive_measures || [],
        recommendations: analysisResult.recommendations || [],
        risk_level: riskLevel,
        reasoning_trace: analysisResult.reasoning_trace || [],
        evidence_extractions: analysisResult.evidence_extractions || [],
        confidence_scores: analysisResult.confidence_scores || {},
        safety_score: safetyScore,
        risk_explanation: riskExplanation,
        created_at: new Date()
      }
    });
  } catch (error) {
    console.error('Safety analysis endpoint failure:', error.message);
    next(error);
  }
};

// 2. Fetch safety analysis for a specific incident ID
exports.getAnalysisByIncidentId = async (req, res, next) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query('SELECT * FROM analyses WHERE incident_id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'No AI analysis records exist yet for this incident report.' } });
    }

    const analysis = rows[0];
    
    // Parse JSON columns back to arrays
    return res.json({
      analysis: {
        id: analysis.id,
        incident_id: analysis.incident_id,
        model_used: analysis.model_used,
        executive_summary: analysis.executive_summary,
        root_causes: typeof analysis.root_causes === 'string' ? JSON.parse(analysis.root_causes) : analysis.root_causes,
        contributing_factors: typeof analysis.contributing_factors === 'string' ? JSON.parse(analysis.contributing_factors) : analysis.contributing_factors,
        corrective_actions: typeof analysis.corrective_actions === 'string' ? JSON.parse(analysis.corrective_actions) : analysis.corrective_actions,
        preventive_measures: typeof analysis.preventive_measures === 'string' ? JSON.parse(analysis.preventive_measures) : analysis.preventive_measures,
        recommendations: typeof analysis.recommendations === 'string' ? JSON.parse(analysis.recommendations) : analysis.recommendations,
        risk_level: analysis.risk_level,
        reasoning_trace: typeof analysis.reasoning_trace === 'string' ? JSON.parse(analysis.reasoning_trace) : analysis.reasoning_trace || [],
        evidence_extractions: typeof analysis.evidence_extractions === 'string' ? JSON.parse(analysis.evidence_extractions) : analysis.evidence_extractions || [],
        confidence_scores: typeof analysis.confidence_scores === 'string' ? JSON.parse(analysis.confidence_scores) : analysis.confidence_scores || {},
        safety_score: analysis.safety_score || 0,
        risk_explanation: analysis.risk_explanation || '',
        created_at: analysis.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};
