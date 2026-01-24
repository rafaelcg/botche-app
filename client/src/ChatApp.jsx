import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Trash2, Volume2, VolumeX, Menu, X, Palette, Plus, Clock } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './App.css';

const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

import { useNavigate } from 'react-router-dom';

function ChatApp() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('standard');
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatId, setChatId] = useState(localStorage.getItem('botche_chat_id') || 'default');
  const [chats, setChats] = useState([]);
  const messagesEndRef = useRef(null);

  const speak = (text) => {
    if (!voiceEnabled) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    fetchMessages();
    fetchChats();
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_URL}/messages?chat_id=${chatId}`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch(`${API_URL}/chats`);
      const data = await res.json();
      setChats(data);
    } catch (err) {
      console.error("Error fetching chats:", err);
    }
  };

  const handleSend = async (e, forcedMode = null) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const activeMode = forcedMode || mode;
    const userMsg = { role: 'user', content: input, mode: activeMode };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, mode: activeMode, chat_id: chatId }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response, mode: activeMode }]);
      speak(data.response);
      fetchChats(); // Refresh history list
    } catch (err) {
      console.error("Error sending message:", err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Bah, deu um erro na lida! Tenta de novo, vivente.", mode: activeMode }]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    const newId = `chat_${Date.now()}`;
    setChatId(newId);
    localStorage.setItem('botche_chat_id', newId);
    setMessages([]);
    setSidebarOpen(false);
  };

  const switchChat = (id) => {
    setChatId(id);
    localStorage.setItem('botche_chat_id', id);
    setSidebarOpen(false);
  };

  const clearHistory = async () => {
    if (!confirm("Quer mesmo apagar tudo, tchê?")) return;
    try {
      await fetch(`${API_URL}/messages`, { method: 'DELETE' });
      setMessages([]);
      setChats([]);
      setChatId('default');
      setSidebarOpen(false);
    } catch (err) {
      console.error("Error clearing history:", err);
    }
  };

  return (
    <div className="app-container">
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            BOTCHÊ
          </div>
          <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        <button className="new-chat-btn" onClick={startNewChat}>
          <Plus size={18} /> Nova Prosa
        </button>

        <nav style={{ flex: 1, marginTop: '20px', overflowY: 'auto' }}>
          <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Histórico de Prosa</p>
          <div className="chat-list">
            {chats.length === 0 && <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.2)', padding: '10px' }}>Nenhuma prosa ainda.</p>}
            {chats.map(id => (
              <button 
                key={id} 
                className={`chat-item ${chatId === id ? 'active' : ''}`}
                onClick={() => switchChat(id)}
              >
                <Clock size={14} />
                <span>{id === 'default' ? 'Conversa Inicial' : 'Prosa Antiga'}</span>
              </button>
            ))}
          </div>

          <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: '30px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Configurações</p>
          <button 
            className={`mode-btn ${voiceEnabled ? 'active' : ''}`}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            Voz: {voiceEnabled ? 'Ligada' : 'Desligada'}
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={clearHistory} className="mode-btn" style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>
            <Trash2 size={14} />
            Limpar Tudo
          </button>
        </div>
      </aside>

      <main className="main-chat">
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#4ade80' }}></div>
              <span style={{ fontWeight: '500', color: 'rgba(255,255,255,0.8)' }}>
                {chatId === 'default' ? 'Papo de Galpão' : 'Prosa Criada'}
              </span>
            </div>
          </div>
          <div className="header-location" style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>
            Rio Grande do Sul • Brasil
          </div>
        </header>

        <div className="messages-container">
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', marginTop: '100px', opacity: 0.5 }}>
              <h2 style={{ marginBottom: '10px' }}>Bah, que silêncio, vivente!</h2>
              <p>Puxe uma cadeira e vamos prosear.</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              {msg.role === 'assistant' ? (
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
          ))}
          {loading && (
            <div className="message assistant" style={{ fontStyle: 'italic', opacity: 0.7 }}>
              Digitando...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="input-area" onSubmit={handleSend}>
          <div className="input-wrapper">
            <button 
              type="button" 
              className="action-btn" 
              title="Gaucho Creator"
              onClick={() => handleSend(null, 'creator')}
              disabled={loading || !input.trim()}
            >
              <Palette size={20} color={input.trim() ? "#fde047" : "#666"} />
            </button>
            <input 
              type="text" 
              placeholder="Fala aí, tchê..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="send-btn" disabled={loading || !input.trim()}>
              <Send size={20} />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default ChatApp;
