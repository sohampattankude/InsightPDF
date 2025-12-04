import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PdfPreview from './PdfPreview';
import Settings from './Settings';
import ChatSidebar from './ChatSidebar';
import './ChatWithPDF.css';
import './ChatWithPDFModal.css';
import axios from 'axios';

function ChatWithPDF({ userEmail, onLogout, currentChatId, onSelectChat, onNewChat, onDeleteChat, isPro = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { pdfUrl: locationPdfUrl, sessionId: locationSessionId } = location.state || {};
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(locationPdfUrl);
  const [sessionId, setSessionId] = useState(locationSessionId);
  const [darkMode, setDarkMode] = useState(false);
  const [suggestedQuestions] = useState([
    "Type of PDF?",
    "summarize pdf"
  ]);
  const messagesEndRef = React.useRef(null);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode', !darkMode);
  };

  // Load chat data when currentChatId changes
  React.useEffect(() => {
    if (currentChatId) {
      const chats = JSON.parse(localStorage.getItem('chats') || '[]');
      const chat = chats.find(c => c.id === currentChatId);
      if (chat) {
        setPdfUrl(chat.pdfUrl);
        setSessionId(chat.sessionId);
        setMessages(chat.messages || []);
        setQuestion(""); // Reset question input
      }
    }
  }, [currentChatId]);

  // Save messages to localStorage whenever they change
  React.useEffect(() => {
    if (currentChatId) {
      const chats = JSON.parse(localStorage.getItem('chats') || '[]');
      const chatIndex = chats.findIndex(c => c.id === currentChatId);
      if (chatIndex !== -1) {
        chats[chatIndex].messages = messages;
        localStorage.setItem('chats', JSON.stringify(chats));
      }
    }
  }, [messages, currentChatId]);

  // Scroll to bottom when messages change
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // If no PDF file and not loading from localStorage, redirect back to upload page
  React.useEffect(() => {
    if (!pdfUrl && !currentChatId) {
      navigate('/');
    }
  }, [pdfUrl, currentChatId, navigate]);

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

  const handleExportPDF = async () => {
    try {
      // Convert blob URL to base64
      let pdfBase64 = null;
      if (pdfUrl) {
        try {
          const response = await fetch(pdfUrl);
          const blob = await response.blob();
          const reader = new FileReader();
          pdfBase64 = await new Promise((resolve) => {
            reader.onloadend = () => {
              resolve(reader.result.split(',')[1]); // Get base64 part
            };
            reader.readAsDataURL(blob);
          });
        } catch (e) {
          console.log('Could not fetch PDF for export:', e);
        }
      }

      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('messages', JSON.stringify(messages));
      if (pdfBase64) {
        formData.append('pdf_base64', pdfBase64);
      }
      
      const res = await axios.post('http://localhost:8000/export_chat_pdf', formData, {
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `chat_export_${sessionId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting PDF:', err);
      alert('Failed to export PDF');
    }
  };

  return (
    <div className="chat-with-sidebar">
      <ChatSidebar 
        currentChatId={currentChatId} 
        onSelectChat={onSelectChat}
        onNewChat={onNewChat}
        onDeleteChat={onDeleteChat}
        onLogout={onLogout}
      />
      <div className="chat-pdf-layout">
        {/* Floating Navbar */}
        <div className="floating-navbar chat-navbar">
          <div className="navbar-left">
            <h1 className="navbar-title">Chat with PDF</h1>
          </div>
          
          <div className="navbar-right">
            {/* Theme Toggle */}
            <button className="theme-toggle" onClick={toggleTheme}>
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
            
            <button 
              className={`subscription-badge ${isPro ? 'pro' : 'free'}`} 
              onClick={() => navigate('/pricing')} 
              title={isPro ? 'Pro Plan' : 'Upgrade to Pro'}
            >
              {isPro ? 'PRO' : 'FREE'}
            </button>
            
            <div className="navbar-user" onClick={() => navigate('/settings')}>
              <div className="user-avatar">
                {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="user-info">
                <span className="user-name">{userEmail ? userEmail.split('@')[0] : 'User'}</span>
                <span className="user-email">{userEmail || 'user@email.com'}</span>
              </div>
              <svg className="user-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="chat-pdf-content">
          <div className="chat-pdf-left">
            <div className="pdf-panel">
              <div className="pdf-panel-header">
                <svg className="panel-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                <span className="pdf-title">Document Preview</span>
              </div>
              <div className="pdf-viewer-wrapper">
                <PdfPreview file={pdfUrl} />
              </div>
            </div>
          </div>
          <div className="chat-pdf-right">
            <div className="chat-panel-header">
              <svg className="panel-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span className="chat-panel-title">Chat with Document</span>
            </div>
            <div className="chat-history">
              {messages.length === 0 ? (
                <div className="chat-empty">
                  <div className="chat-empty-icon">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                      <line x1="9" y1="9" x2="9.01" y2="9"/>
                      <line x1="15" y1="9" x2="15.01" y2="9"/>
                    </svg>
                  </div>
                  <div className="chat-empty-text">How can I help you today?</div>
                  <div className="chat-empty-hint">Ask me anything about your PDF document</div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className={`chat-message ${msg.sender}`}>
                    {msg.sender === 'bot' && (
                      <div className="message-avatar bot-avatar">
                        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="10" rx="2"/>
                          <circle cx="12" cy="5" r="3"/>
                          <line x1="12" y1="8" x2="12" y2="11"/>
                          <line x1="8" y1="16" x2="8" y2="16.01"/>
                          <line x1="16" y1="16" x2="16" y2="16.01"/>
                        </svg>
                      </div>
                    )}
                    <div className="message-bubble">
                      <div className="message-content">
                        {msg.text}
                      </div>
                      <div className="message-time">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    {msg.sender === 'user' && (
                      <div className="message-avatar user-avatar">
                        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                          <circle cx="12" cy="8" r="4"/>
                          <path d="M20 21a8 8 0 1 0-16 0"/>
                        </svg>
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="chat-suggested">
              <div className="chat-suggested-title">
                <svg className="suggested-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="16" x2="12" y2="12"/>
                  <line x1="12" y1="8" x2="12.01" y2="8"/>
                </svg>
                Quick Questions
              </div>
              <div className="chat-suggested-buttons">
                {suggestedQuestions.map((q, idx) => (
                  <button key={idx} className="suggested-btn" onClick={() => handleAsk(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="chat-box">
              <div className="chat-input-wrapper">
                <input
                  type="text"
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAsk(question)}
                  placeholder="Send a message..."
                  disabled={asking}
                />
                <button className="send-btn" onClick={() => handleAsk(question)} disabled={asking || !question}>
                  {asking ? (
                    <span className="send-loading"></span>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                  )}
                </button>
              </div>
              <button onClick={handleExportPDF} className="export-btn" title="Export chat as PDF">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatWithPDF;
