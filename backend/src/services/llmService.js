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
  "reasoning_trace": [
    "Step 1: Analyzed initial conditions and event triggers...",
    "Step 2: Evaluated human and systemic factors...",
    "Step 3: Determined ultimate root cause and risk levels."
  ],
  "evidence_extractions": [
    {
      "finding": "Operator bypassed safety valve",
      "exact_sentence": "The operator admitted to bypassing the secondary safety valve to speed up the process."
    }
  ],
  "root_causes": [
    "Identify specific root cause 1 (underlying systemic, physical, organizational failure).",
    "Identify specific root cause 2..."
  ],
  "contributing_factors": [
    "Specify environmental, behavioral, or procedural contributing factor 1.",
    "Specify contributing factor 2..."
  ],
  "corrective_actions": [
    "Specify immediate corrective action 1 (short-term containment/remedial action)."
  ],
  "preventive_measures": [
    "Specify long-term preventive measure 1 (procedural updates, training, mechanical locks)."
  ],
  "recommendations": [
    "Expert recommendation 1 to prevent recurrences and improve safety culture."
  ],
  "confidence_scores": {
    "root_causes": 95,
    "contributing_factors": 88,
    "recommendations": 90,
    "risk_level": 98
  },
  "safety_score": 45,
  "risk_level": "Set to exactly one of these string values: Low, Medium, High, Critical",
  "risk_explanation": "Explain exactly why this specific risk level was chosen based on the potential consequences and evidence."
}

Ensure all array lists contain clear, actionable, and concrete points (at least 2-3 items per section).
The safety_score must be an integer from 0 to 100, where 100 is perfectly safe and 0 is critically unsafe.
The confidence_scores must be integers from 0 to 100 representing your confidence in the respective sections.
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

  /**
   * Ask follow up question using Gemini
   */
  static async answerQuestionWithGemini(context, question, apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
      const prompt = `You are an AI Safety Assistant. Answer the user's question based strictly on the incident context below.\n\nContext:\n${context}\n\nQuestion: ${question}`;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      console.error('Gemini Chat Failure:', err.message);
      throw new Error('Failed to get answer from Gemini.');
    }
  }

  /**
   * Ask follow up question using Grok
   */
  static async answerQuestionWithGrok(context, question, apiKey) {
    try {
      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'grok-1.5',
          messages: [
            { role: 'system', content: `You are an AI Safety Assistant. Answer based on the context:\n\n${context}` },
            { role: 'user', content: question }
          ]
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message);
      return data.choices[0]?.message?.content || 'No response';
    } catch (err) {
      console.error('Grok Chat Failure:', err.message);
      throw new Error('Failed to get answer from Grok.');
    }
  }

  /**
   * Ask follow up question using Ollama
   */
  static async answerQuestionWithOllama(context, question, endpoint, modelName = 'llama3') {
    try {
      const targetUrl = `${endpoint.replace(/\/$/, '')}/api/chat`;
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          stream: false,
          messages: [
            { role: 'system', content: `You are an AI Safety Assistant. Answer based on the context:\n\n${context}` },
            { role: 'user', content: question }
          ]
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error('Ollama error');
      return data.message?.content || 'No response';
    } catch (err) {
      console.error('Ollama Chat Failure:', err.message);
      throw new Error('Failed to get answer from Ollama.');
    }
  }
}

module.exports = LLMService;
