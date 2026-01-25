import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, MessageSquare, Trash2, Volume2, VolumeX, Menu, X, 
  Palette, Plus, Clock, Download, Image as ImageIcon, 
  Sparkles, Zap, Cpu, BookOpen, LogOut, User as UserIcon,
  LayoutDashboard, Copy, Check, Share2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './App.css';
import SpeechToText from './SpeechToText';
import Lexicon from './Lexicon';
import Weather from './Weather';
import Dashboard from './components/Dashboard';
import { 
  SignedIn, SignedOut, SignInButton, UserButton, 
  useUser, useAuth, SignOutButton 
} from "@clerk/clerk-react";

const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

import { useNavigate } from 'react-router-dom';

function ChatApp() {
  const navigate = useNavigate();
  const { user, isLoaded: isUserLoaded } = useUser();
  const { userId: clerkUserId, isLoaded: isAuthLoaded } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('standard');
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [chatId, setChatId] = useState(localStorage.getItem('botche_chat_id') || 'default');
  
  // Resolve User ID: Clerk if signed in, otherwise localStorage guest ID
  const [userId, setUserId] = useState(() => {
    return localStorage.getItem('botche_user_id') || `user_${Math.random().toString(36).substring(2, 15)}`;
  });

  const [location, setLocation] = useState('Porto Alegre, RS');

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`);
          const data = await res.json();
          if (data.city) {
            setLocation(`${data.city}, ${data.principalSubdivisionCode || 'RS'}`);
          }
        } catch (err) {
          console.log("Geocoding failed, using default");
        }
      });
    }
  }, []);

  useEffect(() => {
    if (isAuthLoaded && clerkUserId) {
      setUserId(clerkUserId);
      localStorage.setItem('botche_user_id', clerkUserId);
    } else if (isAuthLoaded && !clerkUserId) {
      const guestId = localStorage.getItem('botche_user_id') || `user_${Math.random().toString(36).substring(2, 15)}`;
      setUserId(guestId);
      localStorage.setItem('botche_user_id', guestId);
    }
  }, [clerkUserId, isAuthLoaded]);

  const [selectedModel, setSelectedModel] = useState(localStorage.getItem('botche_model') || 'google/gemini-2.0-flash-lite-001');
  const [chats, setChats] = useState([]);
  const [notes, setNotes] = useState(JSON.parse(localStorage.getItem('botche_notes') || '[]'));
  const [newNote, setNewNote] = useState('');
  const [isLexiconOpen, setIsLexiconOpen] = useState(false);
  const [guestMessageCount, setGuestMessageCount] = useState(() => {
    return parseInt(localStorage.getItem('botche_guest_count') || '0');
  });
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const messagesEndRef = useRef(null);

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const shareChat = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Botchê AI - Prosa Gaudéria',
          text: 'Olha só essa prosa que eu tive com o Botchê!',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      copyToClipboard(window.location.href, 'url');
      alert("Link da prosa copiado para a área de transferência!");
    }
  };

  const saveNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    const updatedNotes = [{ id: Date.now(), text: newNote }, ...notes];
    setNotes(updatedNotes);
    localStorage.setItem('botche_notes', JSON.stringify(updatedNotes));
    setNewNote('');
  };

  const deleteNote = (id) => {
    const updatedNotes = notes.filter(n => n.id !== id);
    setNotes(updatedNotes);
    localStorage.setItem('botche_notes', JSON.stringify(updatedNotes));
  };

  const models = [
    { id: 'google/gemini-2.0-flash-lite-001', name: 'Gemini 2.0 Lite', desc: 'Rápido e gratuito', icon: <Sparkles size={14} /> },
    { id: 'google/gemini-2.0-pro-exp-02-05:free', name: 'Gemini 2.0 Pro', desc: 'Superior e detalhado', icon: <Cpu size={14} /> },
    { id: 'google/gemini-2.0-flash-001', name: 'Gemini 2.0 Flash', desc: 'Inteligência balanceada', icon: <Zap size={14} /> },
    { id: 'deepseek/deepseek-reasoner', name: 'DeepSeek R1', desc: 'Raciocínio Profundo', icon: <Sparkles size={14} /> },
    { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3', desc: 'Versátil e veloz', icon: <Zap size={14} /> },
    { id: 'mistralai/mistral-7b-instruct', name: 'Mistral 7B', desc: 'Equilibrado', icon: <MessageSquare size={14} /> },
  ];

  const specialtyModes = [
    { id: 'standard', name: 'Padrão', icon: '🧉', color: 'var(--rs-green)' },
    { id: 'churrasco', name: 'Assado', icon: '🔥', color: 'var(--rs-red)' },
    { id: 'mate', name: 'Chimarrão', icon: '🍃', color: '#4ade80' },
    { id: 'politicagem', name: 'Politicagem', icon: '📜', color: 'var(--rs-yellow)' },
    { id: 'creator', name: 'Artesão', icon: '🎨', color: '#fb923c' },
    { id: 'poeta', name: 'Poeta', icon: '✍️', color: '#a78bfa' },
    { id: 'tradicionalista', name: 'Tradicionalista', icon: '🐎', color: '#ef4444' },
  ];

  const handleModelSelect = (modelId) => {
    setSelectedModel(modelId);
    localStorage.setItem('botche_model', modelId);
  };

  const speak = (text) => {
    if (!voiceEnabled) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/!\[.*\]\(.*\)/g, '')); 
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (userId) {
      fetchMessages();
      fetchChats();
    }
  }, [chatId, userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_URL}/messages?chat_id=${chatId}&user_id=${userId}`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch(`${API_URL}/chats?user_id=${userId}`);
      const data = await res.json();
      setChats(data);
    } catch (err) {
      console.error("Error fetching chats:", err);
    }
  };

  const handleSend = async (e, forcedMode = null) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    // Guest limit check
    if (!clerkUserId && guestMessageCount >= 10) {
      setShowLoginPrompt(true);
      return;
    }

    const activeMode = forcedMode || mode;
    const userMsg = { role: 'user', content: input, mode: activeMode };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input, 
          mode: activeMode, 
          chat_id: chatId,
          user_id: userId,
          model: selectedModel 
        }),
      });
      const data = await res.json();
      
      const assistantMsg = { 
        role: 'assistant', 
        content: data.response, 
        mode: activeMode,
        imageUrl: data.imageUrl
      };
      
      setMessages(prev => [...prev, assistantMsg]);
      speak(data.response);
      fetchChats(); 

      // Increment guest count if not logged in
      if (!clerkUserId) {
        const newCount = guestMessageCount + 1;
        setGuestMessageCount(newCount);
        localStorage.setItem('botche_guest_count', newCount.toString());
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Bah, deu um erro na lida! Tenta de novo, vivente. O chimarrão entupiu a rede.", mode: activeMode }]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    const newId = `chat_${Date.now()}`;
    setChatId(newId);
    localStorage.setItem('botche_chat_id', newId);
    setMessages([]);
    setMode('standard');  // Reset mode to standard to prevent image generation bug
    setSidebarOpen(false);
    setShowDashboard(false);
  };

  const switchChat = (id) => {
    setChatId(id);
    localStorage.setItem('botche_chat_id', id);
    setSidebarOpen(false);
    setShowDashboard(false);
  };

  const clearHistory = async () => {
    if (!confirm("Quer mesmo apagar tudo, tchê? Isso vai limpar todas as tuas prosas!")) return;
    try {
      await fetch(`${API_URL}/messages?user_id=${userId}`, { method: 'DELETE' });
      setMessages([]);
      setChats([]);
      setChatId('default');
      localStorage.setItem('botche_chat_id', 'default');
      setSidebarOpen(false);
    } catch (err) {
      console.error("Error clearing history:", err);
    }
  };

  const deleteChat = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Quer mesmo apagar essa prosa, vivente?")) return;
    try {
      await fetch(`${API_URL}/messages?chat_id=${id}&user_id=${userId}`, { method: 'DELETE' });
      if (chatId === id) {
        setChatId('default');
        localStorage.setItem('botche_chat_id', 'default');
      }
      fetchChats();
    } catch (err) {
      console.error("Error deleting chat:", err);
    }
  };

  const downloadImage = (url) => {
    console.log("Downloading image from:", url);
    const link = document.createElement('a');
    link.href = url;
    link.download = `botche-art-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            BOTCHÊ
          </div>
          {sidebarOpen && (
            <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>
              <X size={24} />
            </button>
          )}
        </div>

        <div className="auth-section">
          <SignedIn>
            <div className="user-profile">
              <UserButton afterSignOutUrl="/" />
              <div className="user-info">
                <span className="user-name">{user?.firstName || 'Gaudério'}</span>
                <span className="user-status">Conectado</span>
              </div>
            </div>
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="login-btn">
                <UserIcon size={18} /> Conectar Galpão
              </button>
            </SignInButton>
          </SignedOut>
        </div>
        
        <button className="new-chat-btn" onClick={startNewChat}>
          <Plus size={18} /> Nova Prosa
        </button>

        <button 
          className={`mode-btn ${showDashboard ? 'active' : ''}`}
          onClick={() => { setShowDashboard(true); setSidebarOpen(false); }}
          style={{ width: '100%', marginTop: '10px', background: 'rgba(255,255,255,0.05)' }}
        >
          <LayoutDashboard size={18} /> Galpão de Controle
        </button>

        <nav style={{ flex: 1, marginTop: '20px', overflowY: 'auto' }}>
          <p className="sidebar-label">Histórico de Prosa</p>
          <div className="chat-list">
            {chats.length === 0 && <p className="empty-history">Nenhuma prosa ainda.</p>}
            {chats.map(chat => (
              <div 
                key={chat.id} 
                className={`chat-item-wrapper ${chatId === chat.id ? 'active' : ''}`}
                onClick={() => switchChat(chat.id)}
              >
                <div className="chat-item-content">
                  <MessageSquare size={14} />
                  <span className="chat-title">{chat.title}</span>
                </div>
                {chat.id !== 'default' && (
                  <button className="delete-chat-mini" onClick={(e) => deleteChat(e, chat.id)}>
                    <X size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <p className="sidebar-label" style={{ marginTop: '30px' }}>Motor de IA</p>
          
          <div className="model-grid">
            {models.map(m => (
              <div 
                key={m.id} 
                className={`model-option ${selectedModel === m.id ? 'active' : ''}`}
                onClick={() => handleModelSelect(m.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {m.icon}
                  <span className="model-name">{m.name}</span>
                </div>
                <span className="model-desc">{m.desc}</span>
              </div>
            ))}
          </div>

          <p className="sidebar-label" style={{ marginTop: '30px' }}>Guaiaca (Notas)</p>
          <div className="notes-section">
            <form onSubmit={saveNote} className="note-form">
              <input 
                type="text" 
                placeholder="Anota aí, vivente..." 
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="note-input"
              />
              <button type="submit" className="note-add-btn"><Plus size={14} /></button>
            </form>
            <div className="notes-list">
              {notes.map(note => (
                <div key={note.id} className="note-item">
                  <span className="note-text">{note.text}</span>
                  <button onClick={() => deleteNote(note.id)} className="note-delete">
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <p className="sidebar-label" style={{ marginTop: '30px' }}>Configurações</p>
          <button 
            className={`mode-btn ${voiceEnabled ? 'active' : ''}`}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            style={{ width: '100%', marginBottom: '10px' }}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            Narração (TTS): {voiceEnabled ? 'Ligada' : 'Desligada'}
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={clearHistory} className="clear-btn">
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
              <div className="status-dot"></div>
              <span className="header-title">
                {showDashboard ? 'Galpão de Controle' : (chatId === 'default' ? 'Papo de Galpão' : (chats.find(c => c.id === chatId)?.title || 'Prosa Gaudéria'))}
              </span>
            </div>
          </div>
          <div className="header-location">
            <Weather externalLocation={location} />
            <button className="lexicon-trigger" onClick={() => setIsLexiconOpen(true)} title="Dicionário">
              <BookOpen size={18} />
              <span>Léxico</span>
            </button>
          </div>
        </header>

        {showDashboard ? (
          <Dashboard user={user} chats={chats} messages={messages} isLexiconOpen={isLexiconOpen} />
        ) : (
          <>
            <div className="messages-container">
              {messages.length === 0 && (
                <div className="welcome-screen">
                  <div className="welcome-icon">🧉</div>
                  <h2>Bah, que silêncio, vivente!</h2>
                  <p>Puxe uma cadeira e vamos prosear sobre o Rio Grande.</p>
                  <div className="suggestion-chips">
                    <button onClick={() => setInput("Cria uma foto de um pôr do sol no pampa")}>Pôr do Sol no Pampa 🌅</button>
                    <button onClick={() => setInput("Como fazer o melhor chimarrão?")}>Dica de Mate 🧉</button>
                    <button onClick={() => setInput("Me conta uma história gaúcha")}>Conto Campeiro 📖</button>
                  </div>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`message ${msg.role} ${msg.imageUrl ? 'has-image' : ''}`}>
                  <div className="message-content">
                    {msg.role === 'assistant' ? (
                      <>
                        <ReactMarkdown 
                          components={{
                            img: ({node, ...props}) => {
                              return (
                                <div className="image-wrapper">
                                  <div className="image-skeleton">Carregando obra de arte...</div>
                                  <img {...props} alt="Botchê Art" loading="lazy" onLoad={(e) => e.target.previousSibling.style.display = 'none'} />
                                  <button className="download-btn" onClick={() => downloadImage(props.src)}>
                                    <Download size={16} />
                                  </button>
                                </div>
                              );
                            }
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                        <div className="message-actions">
                          <button 
                            className="msg-action-btn" 
                            onClick={() => copyToClipboard(msg.content, i)}
                            title="Copiar prosa"
                          >
                            {copiedIndex === i ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                          <button 
                            className="msg-action-btn" 
                            onClick={shareChat}
                            title="Compartilhar"
                          >
                            <Share2 size={14} />
                          </button>
                        </div>
                      </>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="message assistant loading-dots">
                  <span>.</span><span>.</span><span>.</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="input-area" onSubmit={handleSend}>
              {showModeSelector && (
                <div className="specialty-selector">
                  {specialtyModes.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      className={`specialty-pill ${mode === m.id ? 'active' : ''}`}
                      onClick={() => { setMode(m.id); setShowModeSelector(false); }}
                      style={{ '--accent-color': m.color }}
                    >
                      <span className="pill-icon">{m.icon}</span>
                      <span className="pill-name">{m.name}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="input-wrapper">
                <button 
                  type="button"
                  className={`mode-toggle-btn ${mode !== 'standard' ? 'active' : ''}`}
                  onClick={() => setShowModeSelector(!showModeSelector)}
                  title="Mudar Modo de Resposta"
                  style={{ background: specialtyModes.find(m => m.id === mode)?.color + '22', border: '1px solid ' + specialtyModes.find(m => m.id === mode)?.color + '44' }}
                >
                  {specialtyModes.find(m => m.id === mode)?.icon}
                </button>
                <SpeechToText 
                  onTranscript={(text) => setInput(prev => prev ? `${prev} ${text}` : text)} 
                  disabled={loading} 
                />
                <input 
                  type="text" 
                  placeholder={mode === 'creator' ? "Descreve a arte que tu quer..." : "Fala aí, tchê..."} 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                />
                <button type="submit" className="send-btn" disabled={loading || !input.trim()}>
                  <Send size={20} />
                </button>
              </div>
            </form>
          </>
        )}
      </main>
      <Lexicon isOpen={isLexiconOpen} onClose={() => setIsLexiconOpen(false)} />

      {/* Login Prompt Modal for Guests */}
      {showLoginPrompt && (
        <div className="modal-overlay">
          <div className="lexicon-modal login-prompt">
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sparkles size={20} className="text-yellow-400" />
                <h3>Bah, vivente!</h3>
              </div>
              <button onClick={() => setShowLoginPrompt(false)} className="close-btn"><X size={20} /></button>
            </div>
            <div className="lexicon-list" style={{ padding: '30px', textAlign: 'center' }}>
              <div className="welcome-icon" style={{ fontSize: '3rem', marginBottom: '15px' }}>🧉</div>
              <p style={{ color: '#eee', fontSize: '1.1rem', marginBottom: '20px', lineHeight: '1.6' }}>
                Tu já mandou **10 mensagens** pro Botchê! Que tal conectar teu galpão pra gente continuar essa prosa e salvar todo o teu histórico?
              </p>
              <SignInButton mode="modal">
                <button className="new-chat-btn" style={{ background: 'var(--rs-yellow)', color: 'black' }}>
                  Conectar agora, tchê!
                </button>
              </SignInButton>
              <button 
                onClick={() => setShowLoginPrompt(false)} 
                style={{ marginTop: '15px', background: 'transparent', border: 'none', color: '#666', cursor: 'pointer', fontSize: '0.9rem' }}
              >
                Depois eu faço isso...
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatApp;
