import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PdfPreview from './PdfPreview';
import Settings from './Settings';
import Header from './Header';
import ChatSidebar from './ChatSidebar';
import './ChatWithPDF.css';
import './ChatWithPDFModal.css';
import axios from 'axios';

function ChatWithPDF({ userEmail, onLogout, currentChatId, onSelectChat, onNewChat, onDeleteChat }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { pdfUrl: locationPdfUrl, sessionId: locationSessionId } = location.state || {};
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(locationPdfUrl);
  const [sessionId, setSessionId] = useState(locationSessionId);
  const [suggestedQuestions] = useState([
    "Type of PDF?",
    "summarize pdf"
  ]);
  const messagesEndRef = React.useRef(null);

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
        <div className="chat-pdf-header-wrapper">
          <Header onLogout={onLogout} />
        </div>
        <div className="chat-pdf-content">
          <div className="chat-pdf-left">
            <div className="pdf-panel">
              <div className="pdf-panel-header">
                <span className="pdf-icon">📄</span>
                <span className="pdf-title">Document Preview</span>
              </div>
              <div className="pdf-viewer-wrapper">
                <PdfPreview file={pdfUrl} />
              </div>
            </div>
          </div>
          <div className="chat-pdf-right">
            <div className="chat-panel-header">
              <span className="chat-panel-title">💬 Chat with Document</span>
            </div>
            <div className="chat-history">
              {messages.length === 0 ? (
                <div className="chat-empty">
                  <div className="chat-empty-icon">🤖</div>
                  <div className="chat-empty-text">How can I help you today?</div>
                  <div className="chat-empty-hint">Ask me anything about your PDF document</div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className={`chat-message ${msg.sender}`}>
                    {msg.sender === 'bot' && <div className="message-avatar">🤖</div>}
                    <div className="message-bubble">
                      <div className="message-content">
                        {msg.text}
                      </div>
                      <div className="message-time">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    {msg.sender === 'user' && <div className="message-avatar user-avatar">👤</div>}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="chat-suggested">
              <div className="chat-suggested-title">💡 Quick Questions</div>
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
                  {asking ? "..." : "➤"}
                </button>
              </div>
              <button onClick={handleExportPDF} className="export-btn" title="Export chat as PDF">
                📥
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatWithPDF;
