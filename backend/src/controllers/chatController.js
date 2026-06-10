const { pool } = require('../config/db');
const LLMService = require('../services/llmService');

// Handle interactive follow-up questions
exports.askQuestion = async (req, res, next) => {
  const { incident_id } = req.params;
  const { question } = req.body;

  try {
    if (!question) {
      return res.status(400).json({ error: { message: 'Question is required' } });
    }

    // 1. Fetch Incident and Analysis Context
    const [incidents] = await pool.query('SELECT * FROM incidents WHERE id = ?', [incident_id]);
    if (incidents.length === 0) {
      return res.status(404).json({ error: { message: 'Incident not found' } });
    }
    const incident = incidents[0];

    const [analyses] = await pool.query('SELECT * FROM analyses WHERE incident_id = ?', [incident_id]);
    if (analyses.length === 0) {
      return res.status(404).json({ error: { message: 'Analysis not found for this incident. Please run analysis first.' } });
    }
    const analysis = analyses[0];

    // 2. Fetch active model and keys
    const [settingsRows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    const settings = settingsRows[0] || { active_model: 'Gemini' };
    const activeModel = settings.active_model;

    // 3. Construct Context for the AI
    const context = `
    Incident Title: ${incident.title}
    Category: ${incident.category}
    Description: ${incident.description}
    
    Previous AI Analysis:
    Risk Level: ${analysis.risk_level}
    Executive Summary: ${analysis.executive_summary}
    Root Causes: ${analysis.root_causes}
    Contributing Factors: ${analysis.contributing_factors}
    Recommendations: ${analysis.recommendations}
    Risk Explanation: ${analysis.risk_explanation || 'N/A'}
    `;

    let answer = '';

    // 4. Call the LLM
    if (activeModel === 'Gemini') {
      const apiKey = settings.gemini_api_key || process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(400).json({ error: { message: 'Gemini API Key missing.' } });
      answer = await LLMService.answerQuestionWithGemini(context, question, apiKey);
    } else if (activeModel === 'Grok') {
      const apiKey = settings.grok_api_key || process.env.GROK_API_KEY;
      if (!apiKey) return res.status(400).json({ error: { message: 'Grok API Key missing.' } });
      answer = await LLMService.answerQuestionWithGrok(context, question, apiKey);
    } else if (activeModel === 'Ollama') {
      const endpoint = settings.ollama_endpoint || process.env.OLLAMA_ENDPOINT || 'http://localhost:11434';
      answer = await LLMService.answerQuestionWithOllama(context, question, endpoint);
    } else {
      return res.status(400).json({ error: { message: 'Unsupported active model' } });
    }

    // 5. Log audit
    await pool.query(
      'INSERT INTO audit_logs (user_id, action) VALUES (?, ?)',
      [req.user.id, `Asked AI question about incident ID: ${incident_id}`]
    );

    return res.json({ answer });
  } catch (error) {
    console.error('Chat AI Endpoint Error:', error.message);
    next(error);
  }
};

// Handle similar incident search via semantic comparison
exports.findSimilarIncidents = async (req, res, next) => {
  const { incident_id } = req.params;

  try {
    const [incidents] = await pool.query('SELECT * FROM incidents WHERE id = ?', [incident_id]);
    if (incidents.length === 0) {
      return res.status(404).json({ error: { message: 'Incident not found' } });
    }
    const currentIncident = incidents[0];

    // Fetch all other incidents
    const [otherIncidents] = await pool.query('SELECT id, title, category, description FROM incidents WHERE id != ? ORDER BY created_at DESC LIMIT 50', [incident_id]);
    
    if (otherIncidents.length === 0) {
       return res.json({ similar_incidents: [] });
    }

    // Since we can't easily rely on a local vector DB without extra setup, we will use a fast lexical comparison
    // combined with categorical matching for demonstration of semantic search similarity.
    // In a production system, this would use pgvector or MySQL vector plugin, but we will implement
    // a basic Jaccard index / TF-IDF hybrid locally in JS.
    
    const calculateSimilarity = (text1, text2) => {
      const tokenize = text => text.toLowerCase().match(/\b\w+\b/g) || [];
      const set1 = new Set(tokenize(text1));
      const set2 = new Set(tokenize(text2));
      const intersection = new Set([...set1].filter(x => set2.has(x)));
      const union = new Set([...set1, ...set2]);
      return union.size === 0 ? 0 : (intersection.size / union.size);
    };

    const scoredIncidents = otherIncidents.map(inc => {
      let score = calculateSimilarity(currentIncident.description, inc.description);
      // Boost score if category matches
      if (currentIncident.category === inc.category) score += 0.2;
      return {
        ...inc,
        similarity_score: Math.min(Math.round(score * 100), 100)
      };
    });

    // Sort by highest similarity
    scoredIncidents.sort((a, b) => b.similarity_score - a.similarity_score);
    
    // Return top 3 similar
    const topSimilar = scoredIncidents.filter(inc => inc.similarity_score > 5).slice(0, 3);

    return res.json({ similar_incidents: topSimilar });
  } catch (error) {
    next(error);
  }
};
