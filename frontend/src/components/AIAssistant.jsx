import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, Bot, User, Loader2 } from 'lucide-react';

const AIAssistant = ({ incidentId }) => {
  const { authFetch, API_URL } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I am your AI Safety Assistant. You can ask me any follow-up questions about this incident analysis, such as "Why was this classified as High Risk?" or "What contributed most to this incident?"' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await authFetch(`${API_URL}/chat/${incidentId}`, {
        method: 'POST',
        body: JSON.stringify({ question: userMessage })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to fetch response');
      }

      setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${err.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <Bot className="text-cyan" size={24} />
        <h3>Interactive AI Assistant</h3>
      </div>
      
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message-wrapper ${msg.role === 'user' ? 'user-wrapper' : 'ai-wrapper'}`}>
            <div className={`chat-avatar ${msg.role}`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`chat-bubble ${msg.role}`}>
              {msg.content.split('\n').map((line, i) => <p key={i}>{line}</p>)}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="chat-message-wrapper ai-wrapper">
            <div className="chat-avatar ai">
              <Bot size={16} />
            </div>
            <div className="chat-bubble ai typing-indicator">
              <Loader2 className="spin-icon" size={16} />
              <span>Analyzing context...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a follow-up question..."
          className="chat-input"
          disabled={isLoading}
        />
        <button className="chat-send-btn" onClick={handleSend} disabled={!input.trim() || isLoading}>
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default AIAssistant;
