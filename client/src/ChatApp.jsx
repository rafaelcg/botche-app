import React, { useState, useEffect, useRef } from 'react';
import { Send, Flame, Coffee, MessageSquare, Trash2, ShieldCheck, Volume2, VolumeX, Menu, X, Palette } from 'lucide-react';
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
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_URL}/messages`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input, mode };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, mode }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response, mode }]);
      speak(data.response);
    } catch (err) {
      console.error("Error sending message:", err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Bah, deu um erro na lida! Tenta de novo, vivente.", mode }]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!confirm("Quer mesmo apagar essa conversa, tchê?")) return;
    try {
      await fetch(`${API_URL}/messages`, { method: 'DELETE' });
      setMessages([]);
      setSidebarOpen(false);
    } catch (err) {
      console.error("Error clearing history:", err);
    }
  };

  const selectMode = (m) => {
    setMode(m);
    setSidebarOpen(false);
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
        
        <div className="flag-stripe" style={{ marginBottom: '30px', marginTop: '10px' }}>
          <div className="stripe-green"></div>
          <div className="stripe-red"></div>
          <div className="stripe-yellow"></div>
        </div>

        <nav style={{ flex: 1 }}>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginBottom: '15px', textTransform: 'uppercase', letterSpacing: '1px' }}>Modos de Conversa</p>
          <button 
            className={`mode-btn ${mode === 'standard' ? 'active' : ''}`}
            onClick={() => selectMode('standard')}
          >
            <MessageSquare size={18} />
            Papo de Galpão
          </button>
          <button 
            className={`mode-btn ${mode === 'churrasco' ? 'active' : ''}`}
            onClick={() => selectMode('churrasco')}
          >
            <Flame size={18} color="#da121a" />
            Churrasco Master
          </button>
          <button 
            className={`mode-btn ${mode === 'mate' ? 'active' : ''}`}
            onClick={() => selectMode('mate')}
          >
            <Coffee size={18} color="#009b3a" />
            Mate Guru
          </button>
          <button 
            className={`mode-btn ${mode === 'creator' ? 'active' : ''}`}
            onClick={() => selectMode('creator')}
          >
            <Palette size={18} color="#fde047" />
            Gaucho Creator
          </button>

          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: '30px', marginBottom: '15px', textTransform: 'uppercase', letterSpacing: '1px' }}>Configurações</p>
          <button 
            className={`mode-btn ${voiceEnabled ? 'active' : ''}`}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            Modo de Voz: {voiceEnabled ? 'Ligado' : 'Desligado'}
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={clearHistory} className="mode-btn" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
            <Trash2 size={16} />
            Limpar Memória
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
                {mode === 'standard' ? 'Papo de Galpão' : mode === 'churrasco' ? 'Assando o Costelão' : mode === 'mate' ? 'Preparando o Mate' : 'Criando Arte Gaúcha'}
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
