import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PdfPreview from './PdfPreview';
import Settings from './Settings';
import Header from './Header';
import './ChatWithPDF.css';
import './ChatWithPDFModal.css';
import axios from 'axios';

function ChatWithPDF({ userEmail, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { pdfUrl, sessionId } = location.state || {};
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [suggestedQuestions] = useState([
    "Type of PDF?",
    "summarize pdf"
  ]);
  const messagesEndRef = React.useRef(null);

  // Load messages from sessionStorage on mount
  React.useEffect(() => {
    if (sessionId) {
      const savedMessages = sessionStorage.getItem(`chat_history_${sessionId}`);
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      }
    }
  }, [sessionId]);

  // Save messages to sessionStorage whenever they change
  React.useEffect(() => {
    if (sessionId && messages.length > 0) {
      sessionStorage.setItem(`chat_history_${sessionId}`, JSON.stringify(messages));
    }
  }, [messages, sessionId]);

  // Scroll to bottom when messages change
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // If no PDF file, redirect back to upload page
  React.useEffect(() => {
    if (!pdfUrl) {
      navigate('/');
    }
  }, [pdfUrl, navigate]);

  const handleAsk = async (q) => {
    if (!q.trim()) return;
    setAsking(true);
    setQuestion(""); // Clear input immediately
    
    // Add user message
    const newMessages = [...messages, { sender: 'user', text: q }];
    setMessages(newMessages);

    try {
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('question', q);
      formData.append('email', userEmail); // Send email for limit check
      const res = await axios.post('http://localhost:8000/ask', formData);
      
      // Add bot answer
      setMessages(prev => [...prev, { sender: 'bot', text: res.data.answer }]);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        const errorMsg = "Daily limit reached. Please upgrade to Pro.";
        setMessages(prev => [...prev, { sender: 'bot', text: errorMsg }]);
        setTimeout(() => {
            navigate("/pricing");
        }, 2000);
      } else {
        setMessages(prev => [...prev, { sender: 'bot', text: "Error getting answer" }]);
      }
    }
    setAsking(false);
  };

  return (
    <div className="chat-pdf-layout">
      <div className="chat-pdf-header-wrapper">
        <Header onLogout={onLogout} />
      </div>
      <div className="chat-pdf-content">
        <div className="chat-pdf-left">
          <PdfPreview file={pdfUrl} />
        </div>
        <div className="chat-pdf-right">
          <div className="chat-suggested">
            <div className="chat-suggested-title">✨ Suggested questions:</div>
          {suggestedQuestions.map((q, idx) => (
            <div key={idx} className="chat-suggested-question">
              {q}
              <button onClick={() => handleAsk(q)}>&rarr;</button>
            </div>
          ))}
        </div>
        <div className="chat-history">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-message ${msg.sender}`}>
              <div className="message-content">
                {msg.sender === 'bot' && <strong>Answer: </strong>}
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="chat-box">
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAsk(question)}
            placeholder="Hey! Ask me anything about your PDF."
            disabled={asking}
          />
          <button onClick={() => handleAsk(question)} disabled={asking || !question}>
            {asking ? "Asking..." : "Send"}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}

export default ChatWithPDF;
