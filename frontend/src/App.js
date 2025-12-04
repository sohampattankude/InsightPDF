

import React, { useState } from "react";
import { useNavigate, Routes, Route } from "react-router-dom";
import axios from "axios";
import "./App.css";

import Header from "./Header";
import Footer from "./Footer";
import Login from "./Login";
import Register from "./Register";
import Settings from "./Settings";
import ForgotPassword from "./ForgotPassword";
import FileUploadBox from "./FileUploadBox";
import PdfPreview from "./PdfPreview";
import ChatWithPDF from "./ChatWithPDF";
import ChatSidebar from "./ChatSidebar";
import AdminPanel from "./AdminPanel";
import Pricing from "./Pricing";
import Payment from "./Payment";

function useShowFooterOnScroll() {
  const [showFooter, setShowFooter] = useState(false);
  React.useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      // Show footer if scrolled within 100px of bottom
      setShowFooter(scrollY + windowHeight >= docHeight - 100);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return showFooter;
}


function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [sessionId, setSessionId] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [showFooter, setShowFooter] = useState(false);
  const [isPro, setIsPro] = useState(false); // Track subscription status
  const [darkMode, setDarkMode] = useState(false); // Theme toggle
  const navigate = useNavigate();

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode', !darkMode);
  };

  const handleMainScroll = (e) => {
    const el = e.target;
    const isAtBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 100;
    setShowFooter(isAtBottom);
  };

  React.useEffect(() => {
    const newSessionId = Math.random().toString(36).substring(2, 15);
    setSessionId(newSessionId);
  }, []);

  // Load chats on login
  React.useEffect(() => {
    if (loggedIn) {
      loadChatsForUser();
    }
  }, [loggedIn]);

  const loadChatsForUser = () => {
    const chats = JSON.parse(localStorage.getItem('chats') || '[]');
    if (chats.length > 0) {
      setCurrentChatId(chats[0].id);
    }
  };

  const handleLogin = (email, planType = "free") => {
    setLoggedIn(true);
    setUserEmail(email);
    setIsPro(planType === "pro");
    if (email === "sohampattan@gmail.com") {
      setIsAdmin(true);
      navigate("/admin");
    } else {
      setIsAdmin(false);
      navigate("/");
    }
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setUserEmail("");
    setIsAdmin(false);
    setIsPro(false);
    setPdfFile(null);
    setCurrentChatId(null);
    setSessionId(Math.random().toString(36).substring(2, 15));
    navigate("/login");
  };

  const handleNewChat = () => {
    const newChatId = `chat_${Date.now()}`;
    const newSessionId = Math.random().toString(36).substring(2, 15);
    const chats = JSON.parse(localStorage.getItem('chats') || '[]');
    const newChat = {
      id: newChatId,
      name: `Chat ${chats.length + 1}`,
      createdAt: new Date().toISOString(),
      pdfUrl: null,
      sessionId: newSessionId,
      messages: []
    };
    chats.unshift(newChat);
    localStorage.setItem('chats', JSON.stringify(chats));
    setCurrentChatId(newChatId);
    setSessionId(newSessionId);
    setPdfFile(null);
    navigate('/');
  };

  const handleSelectChat = (chatId) => {
    const chats = JSON.parse(localStorage.getItem('chats') || '[]');
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      setCurrentChatId(chatId);
      if (chat.pdfUrl && chat.sessionId) {
        // Has PDF, go to chat page
        navigate('/chat', { state: { pdfUrl: chat.pdfUrl, sessionId: chat.sessionId } });
      } else {
        // No PDF yet, go to upload page
        setPdfFile(null);
        navigate('/');
      }
    }
  };

  const handleDeleteChat = (chatId) => {
    const chats = JSON.parse(localStorage.getItem('chats') || '[]');
    const updatedChats = chats.filter(c => c.id !== chatId);
    localStorage.setItem('chats', JSON.stringify(updatedChats));
    if (currentChatId === chatId) {
      if (updatedChats.length > 0) {
        handleSelectChat(updatedChats[0].id);
      } else {
        setCurrentChatId(null);
        navigate('/');
      }
    }
  };

  const updateChatWithPdf = (chatId, pdfUrl, sessionId) => {
    const chats = JSON.parse(localStorage.getItem('chats') || '[]');
    const chatIndex = chats.findIndex(c => c.id === chatId);
    if (chatIndex !== -1) {
      chats[chatIndex].pdfUrl = pdfUrl;
      chats[chatIndex].sessionId = sessionId;
      localStorage.setItem('chats', JSON.stringify(chats));
    }
  };

  const updateChatMessages = (chatId, messages) => {
    const chats = JSON.parse(localStorage.getItem('chats') || '[]');
    const chatIndex = chats.findIndex(c => c.id === chatId);
    if (chatIndex !== -1) {
      chats[chatIndex].messages = messages;
      localStorage.setItem('chats', JSON.stringify(chats));
    }
  };

const handlePdfChange = (input) => {
  if (input instanceof File) {
    setPdfFile(input);
    setAnswer("");
  } else if (input && input.target && input.target.files && input.target.files[0]) {
    setPdfFile(input.target.files[0]);
    setAnswer("");
  }
};

  const handleUpload = async () => {
    if (!pdfFile) return;
    setUploading(true);
    setAnswer("");
    const formData = new FormData();
    formData.append("file", pdfFile);
    formData.append("session_id", sessionId);
    try {
      await axios.post("http://localhost:8000/upload_pdf", formData);
      setTimeout(() => {
        setUploading(false);
        const pdfUrl = URL.createObjectURL(pdfFile);
        
        // Update current chat with PDF and sessionId
        if (currentChatId) {
          updateChatWithPdf(currentChatId, pdfUrl, sessionId);
        }
        
        navigate("/chat", { state: { pdfUrl, sessionId } });
        setPdfFile(null);
      }, 400);
    } catch (err) {
      setUploading(false);
      alert("Error uploading PDF");
    }
  };

  const handleAsk = async () => {
    if (!question) return;
    setAsking(true);
    const formData = new FormData();
    formData.append("session_id", sessionId);
    formData.append("question", question);
    try {
      const res = await axios.post("http://localhost:8000/ask", formData);
      setAnswer(res.data.answer);
    } catch (err) {
      setAnswer("Error getting answer");
    }
    setAsking(false);
  };

  return (
    <Routes>
      <Route
        path="/register"
        element={<Register onRegister={(email) => { handleLogin(email); navigate("/"); }} />}
      />
      <Route
        path="/login"
        element={<Login onLogin={handleLogin} />}
      />
      <Route
        path="/"
        element={
          <div style={{ display: 'flex', height: '100vh' }}>
            {/* Animated Background */}
            <div className="app-background">
              <div className="gradient-orb gradient-orb-1"></div>
              <div className="gradient-orb gradient-orb-2"></div>
              <div className="gradient-orb gradient-orb-3"></div>
              <div className="grid-pattern"></div>
            </div>
            
            <ChatSidebar 
              currentChatId={currentChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
              onDeleteChat={handleDeleteChat}
              onLogout={handleLogout}
            />
            <div 
              className="main-scroll-container"
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', position: 'relative' }}
              onScroll={handleMainScroll}
            >
              {/* Floating Top Navbar */}
              <div className="floating-navbar">
                <div className="navbar-left">
                  <h1 className="navbar-title">Dashboard</h1>
                </div>
                
                <div className="navbar-right">
                  {/* Theme Toggle */}
                  <button className="theme-toggle" onClick={toggleTheme} title={darkMode ? 'Light Mode' : 'Dark Mode'}>
                    {darkMode ? (
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                        <circle cx="12" cy="12" r="5"/>
                        <line x1="12" y1="1" x2="12" y2="3"/>
                        <line x1="12" y1="21" x2="12" y2="23"/>
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                        <line x1="1" y1="12" x2="3" y2="12"/>
                        <line x1="21" y1="12" x2="23" y2="12"/>
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                      </svg>
                    )}
                  </button>
                  
                  {!loggedIn ? (
                    <button className="navbar-login-btn" onClick={() => navigate('/login')}>
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                        <polyline points="10 17 15 12 10 7"/>
                        <line x1="15" y1="12" x2="3" y2="12"/>
                      </svg>
                      <span>Login</span>
                    </button>
                  ) : (
                    <>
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
                    </>
                  )}
                </div>
              </div>
              
              <div className="main-content">
                <div className="hero-section">
                  <h1 className="hero-title">Multimodal PDF Analyzer</h1>
                  <p className="hero-subtitle">Upload your PDF documents and get instant AI-powered insights, summaries, and answers to your questions.</p>
                </div>
                <div className="upload-card">
                  <FileUploadBox
                    onFileSelect={handlePdfChange}
                    uploading={uploading}
                  />
                  {pdfFile && (
                    <div className="upload-action">
                      <button
                        className="upload-btn"
                        onClick={handleUpload}
                        disabled={uploading || !pdfFile}
                      >
                        {uploading ? (
                          <>
                            <span className="upload-spinner"></span>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                              <polyline points="17 8 12 3 7 8"/>
                              <line x1="12" y1="3" x2="12" y2="15"/>
                            </svg>
                            Upload PDF
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
                
                {/* How to Get Started Section */}
                <div className="getting-started-section">
                  <div className="section-badge">SIMPLE PROCESS</div>
                  <h2 className="getting-started-title">Get insights in 3 easy steps</h2>
                  
                  <div className="steps-timeline">
                    <div className="timeline-line"></div>
                    
                    <div className="step-item">
                      <div className="step-marker">
                        <span>01</span>
                      </div>
                      <div className="step-card-new">
                        <div className="step-icon-wrapper blue">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <line x1="12" y1="18" x2="12" y2="12"/>
                            <line x1="9" y1="15" x2="15" y2="15"/>
                          </svg>
                        </div>
                        <div className="step-text">
                          <h3>Upload Document</h3>
                          <p>Simply drag & drop or browse to upload your PDF. Supports up to 20MB files.</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="step-item">
                      <div className="step-marker">
                        <span>02</span>
                      </div>
                      <div className="step-card-new">
                        <div className="step-icon-wrapper purple">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2a10 10 0 1 0 10 10H12V2z"/>
                            <path d="M12 2a10 10 0 0 1 10 10"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        </div>
                        <div className="step-text">
                          <h3>AI Analysis</h3>
                          <p>Our multimodal AI reads text, analyzes images, and extracts data from tables.</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="step-item">
                      <div className="step-marker">
                        <span>03</span>
                      </div>
                      <div className="step-card-new">
                        <div className="step-icon-wrapper green">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                          </svg>
                        </div>
                        <div className="step-text">
                          <h3>Start Chatting</h3>
                          <p>Ask anything about your document and get instant, accurate answers.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {showFooter && <Footer />}
            </div>
          </div>
        }
      />
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />
      <Route
        path="/settings"
        element={<Settings userEmail={userEmail} onLogout={handleLogout} />}
      />
      <Route
        path="/chat"
        element={<ChatWithPDF 
          userEmail={userEmail} 
          onLogout={handleLogout}
          currentChatId={currentChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
        />}
      />
      <Route
        path="/pricing"
        element={<Pricing userEmail={userEmail} />}
      />
      <Route
        path="/payment"
        element={<Payment userEmail={userEmail} onUpgrade={() => setIsPro(true)} />}
      />
      <Route
        path="/admin"
        element={isAdmin ? <AdminPanel userEmail={userEmail} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />}
      />
    </Routes>
  );
}

export default App;
