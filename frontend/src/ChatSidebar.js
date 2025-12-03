import React, { useState, useEffect } from 'react';
import './ChatSidebar.css';

function ChatSidebar({ currentChatId, onSelectChat, onNewChat, onDeleteChat }) {
  const [chats, setChats] = useState([]);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = () => {
    const savedChats = JSON.parse(localStorage.getItem('chats') || '[]');
    setChats(savedChats);
  };

  const handleNewChat = () => {
    onNewChat();
    loadChats();
  };

  const handleSelectChat = (chatId) => {
    onSelectChat(chatId);
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this chat?')) {
      onDeleteChat(chatId);
      loadChats();
    }
  };

  return (
    <div className="chat-sidebar">
      <div className="sidebar-header">
        <h2>Chats</h2>
        <button className="new-chat-btn" onClick={handleNewChat} title="New Chat">
          ➕
        </button>
      </div>
      <div className="chats-list">
        {chats.length === 0 ? (
          <div className="no-chats">No chats yet</div>
        ) : (
          chats.map((chat) => (
            <div
              key={chat.id}
              className={`chat-item ${currentChatId === chat.id ? 'active' : ''}`}
              onClick={() => handleSelectChat(chat.id)}
            >
              <div className="chat-item-content">
                <div className="chat-name">{chat.name}</div>
                <div className="chat-time">{new Date(chat.createdAt).toLocaleDateString()}</div>
              </div>
              <button
                className="delete-btn"
                onClick={(e) => handleDeleteChat(e, chat.id)}
                title="Delete chat"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ChatSidebar;
