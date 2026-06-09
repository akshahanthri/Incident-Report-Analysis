const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Clean and parse JSON from raw model string outputs
 * Handles potential markdown JSON wrapping (e.g. ```json ... ```)
 */
function cleanAndParseJSON(rawText) {
  if (!rawText) throw new Error('Received empty text from AI engine');
  
  let cleaned = rawText.trim();
  
  // Remove markdown code block wrappers if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  
  cleaned = cleaned.trim();
  
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Failed to parse clean JSON. Raw text was:', rawText);
    throw new Error('AI analysis completed but did not return valid JSON. Please try again.');
  }
}

/**
 * System instruction prompt defining the expected response format and analysis guidelines
 */
const SYSTEM_INSTRUCTION = `
You are a highly experienced industrial safety specialist and expert root cause analyst.
You must analyze the provided incident report narrative and generate a structured JSON safety analysis.

Your response MUST be a single, valid JSON object following this EXACT schema, with no additional commentary, markdown wrappers outside the JSON, or conversational filler:

{
  "executive_summary": "Provide a comprehensive 3-4 sentence professional summary of what transpired, the main hazards identified, and the primary focus of response.",
  "root_causes": [
    "Identify specific root cause 1 (underlying systemic, physical, organizational failure).",
    "Identify specific root cause 2..."
  ],
  "contributing_factors": [
    "Specify environmental, behavioral, or procedural contributing factor 1.",
    "Specify contributing factor 2..."
  ],
  "corrective_actions": [
    "Specify immediate corrective action 1 (short-term containment/remedial action).",
    "Specify corrective action 2..."
  ],
  "preventive_measures": [
    "Specify long-term preventive measure 1 (procedural updates, training, mechanical locks).",
    "Specify preventive measure 2..."
  ],
  "risk_level": "Set to exactly one of these string values: Low, Medium, High, Critical",
  "recommendations": [
    "Expert recommendation 1 to prevent recurrences and improve safety culture.",
    "Expert recommendation 2..."
  ]
}

Ensure all array lists contain clear, actionable, and concrete points (at least 2-3 items per section).
Decide the risk_level based on these parameters:
- Low: Minor near miss, no injuries, no equipment damage.
- Medium: Equipment failure resolved quickly, minor injury requiring basic first aid.
- High: Injury requiring medical attention, significant equipment damage, fire resolved locally.
- Critical: Major fire, severe injury, environmental leak, threat to life or chemical release.
`;

/**
 * Unified LLM Client Router
 */
class LLMService {
  /**
   * Run incident analysis using Gemini API
   */
  static async analyzeWithGemini(narrative, apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      // Use standard flash model
      const model = genAI.getGenerativeModel({
        model: 'gemini-3.5-flash',
        systemInstruction: SYSTEM_INSTRUCTION
      });

      const prompt = `Analyze this safety incident report narrative:\n\n${narrative}`;
      
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2
        }
      });

      const responseText = result.response.text();
      return cleanAndParseJSON(responseText);
    } catch (err) {
      console.error('Gemini Analysis Service Failure:', err.message);
      throw new Error(`Gemini LLM failure: ${err.message}`);
    }
  }

  /**
   * Run incident analysis using Grok API (x.ai completions endpoint)
   */
  static async analyzeWithGrok(narrative, apiKey) {
    try {
      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'grok-1.5',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_INSTRUCTION },
            { role: 'user', content: `Analyze this safety incident report narrative:\n\n${narrative}` }
          ]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || `HTTP error ${response.status}`);
      }

      const responseText = data.choices[0]?.message?.content;
      return cleanAndParseJSON(responseText);
    } catch (err) {
      console.error('Grok Analysis Service Failure:', err.message);
      throw new Error(`Grok LLM failure: ${err.message}`);
    }
  }

  /**
   * Run incident analysis using Local Ollama instance
   */
  static async analyzeWithOllama(narrative, endpoint, modelName = 'llama3') {
    try {
      const targetUrl = `${endpoint.replace(/\/$/, '')}/api/chat`;
      
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          temperature: 0.2,
          format: 'json', // Natively forces Ollama models to return JSON
          stream: false,
          messages: [
            { role: 'system', content: SYSTEM_INSTRUCTION },
            { role: 'user', content: `Analyze this safety incident report narrative:\n\n${narrative}` }
          ]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(`Ollama HTTP error ${response.status}`);
      }

      const responseText = data.message?.content;
      return cleanAndParseJSON(responseText);
    } catch (err) {
      console.error('Ollama Analysis Service Failure:', err.message);
      throw new Error(`Ollama local instance failure (Verify Ollama is running at ${endpoint} and model '${modelName}' is pulled): ${err.message}`);
    }
  }
}

module.exports = LLMService;
