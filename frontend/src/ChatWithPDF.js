import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PdfPreview from './PdfPreview';
import Settings from './Settings';
import './ChatWithPDF.css';
import './ChatWithPDFModal.css';
import axios from 'axios';

function ChatWithPDF({ userEmail }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { pdfUrl, sessionId } = location.state || {};
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [suggestedQuestions] = useState([
    "Type of PDF?",
    "summarize pdf"
  ]);

  // If no PDF file, redirect back to upload page
  React.useEffect(() => {
    if (!pdfUrl) {
      navigate('/');
    }
  }, [pdfUrl, navigate]);

  const handleAsk = async (q) => {
    setAsking(true);
    setQuestion(q);
    try {
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('question', q);
      formData.append('email', userEmail); // Send email for limit check
      const res = await axios.post('http://localhost:8000/ask', formData);
      setAnswer(res.data.answer);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        setAnswer("Daily limit reached. Please upgrade to Pro.");
        setTimeout(() => {
            navigate("/pricing");
        }, 2000);
      } else {
        setAnswer("Error getting answer");
      }
    }
    setAsking(false);
  };

  return (
    <div className="chat-pdf-layout">
      {showSettings && (
        <div className="chat-pdf-modal-overlay">
          <div className="chat-pdf-modal-content">
            <Settings userEmail={userEmail} onClose={() => setShowSettings(false)} />
          </div>
        </div>
      )}
      <div className="chat-pdf-topbar">
        <button className="chat-pdf-reloadbtn" onClick={() => navigate('/')}>↻</button>
        <span className="chat-pdf-title">Chat with PDF</span>
        <button className="chat-pdf-accountbtn" onClick={() => setShowSettings(true)} title="Account">
          <span style={{fontSize: '1.7rem'}}>👤</span>
        </button>
      </div>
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
        <div className="chat-box">
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Hey! Ask me anything about your PDF."
            disabled={asking}
          />
          <button onClick={() => handleAsk(question)} disabled={asking || !question}>
            {asking ? "Asking..." : "Send"}
          </button>
        </div>
        {answer && (
          <div className="chat-answer">
            <strong>Answer:</strong>
            <div>{answer}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatWithPDF;
