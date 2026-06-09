const { pool } = require('../config/db');

// 1. Fetch settings (Securely mask API keys)
exports.getSettings = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Settings profile not found' } });
    }

    const settings = rows[0];
    
    // Return parameters with masked keys
    return res.json({
      settings: {
        active_model: settings.active_model,
        ollama_endpoint: settings.ollama_endpoint,
        gemini_api_key_configured: !!(settings.gemini_api_key || process.env.GEMINI_API_KEY),
        grok_api_key_configured: !!(settings.grok_api_key || process.env.GROK_API_KEY)
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Update settings (Preserve existing keys if not overwritten)
exports.updateSettings = async (req, res, next) => {
  const { active_model, ollama_endpoint, gemini_api_key, grok_api_key } = req.body;

  try {
    // 1. Verify role is Admin (should be locked at routing layer, but verify here too)
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: { message: 'Access denied. Settings can only be configured by an administrator.' } });
    }

    // 2. Load existing settings
    const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Settings profile not found' } });
    }
    const currentSettings = rows[0];

    // 3. Determine new values
    const finalModel = active_model || currentSettings.active_model;
    const finalOllama = ollama_endpoint !== undefined ? ollama_endpoint : currentSettings.ollama_endpoint;
    
    // Only update keys if a non-empty, non-placeholder string is provided
    let finalGemini = currentSettings.gemini_api_key;
    if (gemini_api_key && gemini_api_key.trim() !== '' && !gemini_api_key.startsWith('••••')) {
      finalGemini = gemini_api_key.trim();
    }
    
    let finalGrok = currentSettings.grok_api_key;
    if (grok_api_key && grok_api_key.trim() !== '' && !grok_api_key.startsWith('••••')) {
      finalGrok = grok_api_key.trim();
    }

    // 4. Update row
    await pool.query(
      `UPDATE settings 
       SET active_model = ?, ollama_endpoint = ?, gemini_api_key = ?, grok_api_key = ?
       WHERE id = 1`,
      [finalModel, finalOllama, finalGemini, finalGrok]
    );

    // 5. Log audit action
    await pool.query(
      'INSERT INTO audit_logs (user_id, action) VALUES (?, ?)',
      [req.user.id, `Updated safety system settings: Model set to ${finalModel}, Ollama endpoint to ${finalOllama}`]
    );

    return res.json({
      message: 'System settings updated successfully',
      settings: {
        active_model: finalModel,
        ollama_endpoint: finalOllama,
        gemini_api_key_configured: !!(finalGemini || process.env.GEMINI_API_KEY),
        grok_api_key_configured: !!(finalGrok || process.env.GROK_API_KEY)
      }
    });
  } catch (error) {
    next(error);
  }
};
