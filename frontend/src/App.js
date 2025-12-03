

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
  const navigate = useNavigate();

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

  const handleLogin = (email) => {
    setLoggedIn(true);
    setUserEmail(email);
    if (email === "sohampattan@gmail.com") {
      setIsAdmin(true);
      navigate("/admin");
    } else {
      setIsAdmin(false);
    }
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setUserEmail("");
    setIsAdmin(false);
    setPdfFile(null);
    setCurrentChatId(null);
    setSessionId(Math.random().toString(36).substring(2, 15));
    navigate("/");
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

  const showFooter = useShowFooterOnScroll();

  return (
    <Routes>
      <Route
        path="/register"
        element={<Register onRegister={(email) => { handleLogin(email); navigate("/"); }} />}
      />
      <Route
        path="/"
        element={
          !loggedIn ? (
            <Login onLogin={handleLogin} />
          ) : (
            <div style={{ display: 'flex', height: '100vh' }}>
              <ChatSidebar 
                currentChatId={currentChatId}
                onSelectChat={handleSelectChat}
                onNewChat={handleNewChat}
                onDeleteChat={handleDeleteChat}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Header onLogout={handleLogout} />
                <div className="app-container">
                  <h2 style={{ textAlign: "center", marginBottom: 32 }}>Multimodal PDF Analyzer</h2>
                  <FileUploadBox
                    onFileSelect={handlePdfChange}
                    uploading={uploading}
                  />
                  {pdfFile && (
                    <div style={{ textAlign: "center", marginBottom: 16 }}>
                      <button
                        onClick={handleUpload}
                        disabled={uploading || !pdfFile}
                        style={{ background: '#6b7280', color: '#fff', borderRadius: 8, padding: '10px 32px', fontSize: '1.1rem', border: 'none', cursor: 'pointer' }}
                      >
                        {uploading ? "Uploading..." : "Upload PDF"}
                      </button>
                    </div>
                  )}
                </div>
                {showFooter && <Footer />}
              </div>
            </div>
          )
        }
      />
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />
      <Route
        path="/settings"
        element={<Settings userEmail={userEmail} />}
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
        element={<Payment userEmail={userEmail} />}
      />
      <Route
        path="/admin"
        element={isAdmin ? <AdminPanel userEmail={userEmail} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />}
      />
    </Routes>
  );
}

export default App;
