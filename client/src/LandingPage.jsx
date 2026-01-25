import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Coffee, MessageSquare, ShieldCheck, ArrowRight, Sparkles, ChevronDown } from 'lucide-react';
import './LandingPage.css';

function LandingPage() {
  const navigate = useNavigate();

  const scrollToFeatures = () => {
    document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="landing-container">
      <header className="landing-header">
        <div className="logo-container">
          <span className="logo-text">BOTCHÊ</span>
        </div>
        <nav className="landing-nav">
          <button onClick={() => navigate('/chat')} className="nav-btn">Entrar na Prosa</button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="flag-bg">
            <div className="s-green"></div>
            <div className="s-red"></div>
            <div className="s-yellow"></div>
          </div>
          
          <div className="hero-content">
            <div className="hero-badge">
              <Sparkles size={14} className="sparkle-icon" />
              <span>A Revolução Gaúcha em IA</span>
            </div>
            
            <h1 className="hero-title">
              A Inteligência Artificial que fala a <span className="highlight-text">tua língua<span className="underline-draw"></span></span>.
            </h1>
            
            <p className="hero-subtitle">
              O assistente virtual mais bagual do Rio Grande. Do chimarrão ao costelão, 
              o Botchê tá aqui pra te ajudar na lida com os melhores motores de IA: Gemini 2.0 e DeepSeek.
            </p>
            
            <div className="hero-actions">
              <button className="cta-btn primary" onClick={() => navigate('/chat')}>
                Começar a Prosear <ArrowRight size={20} />
              </button>
              <button className="cta-btn secondary" onClick={scrollToFeatures}>
                Ver Funcionalidades
              </button>
            </div>
          </div>
          
          <div className="scroll-indicator" onClick={scrollToFeatures}>
            <ChevronDown size={24} />
          </div>
        </section>

        <section id="features" className="features">
          <div className="section-header">
            <span className="section-label">O que ele faz?</span>
            <h2>Ferramentas de um verdadeiro Gaúcho</h2>
          </div>
          
          <div className="feature-grid">
            <div className="feature-card">
              <div className="icon-wrapper mate">
                <Coffee className="f-icon" />
              </div>
              <h3>Mate Guru</h3>
              <p>Dicas de quem entende pra preparar aquele chimarrão que não entope nem com reza braba.</p>
            </div>
            
            <div className="feature-card">
              <div className="icon-wrapper churrasco">
                <Flame className="f-icon" />
              </div>
              <h3>Churrasco Master</h3>
              <p>Aprenda os segredos do fogo de chão e como temperar a carne só no sal grosso, sem frescura.</p>
            </div>
            
            <div className="feature-card">
              <div className="icon-wrapper creator">
                <Sparkles className="f-icon" />
              </div>
              <h3>Gaucho Creator</h3>
              <p>Gere artes incríveis das nossas tradições apenas pedindo no chat. Inteligência visual gaudéria.</p>
            </div>
            
            <div className="feature-card">
              <div className="icon-wrapper poeta">
                <MessageSquare className="f-icon" style={{ color: '#a78bfa' }} />
              </div>
              <h3>Pajada & Poesia</h3>
              <p>O Botchê agora é poeta! Peça versos, rimas e pajadas sobre a vida campeira e a querência.</p>
            </div>
          </div>
        </section>

        <section className="about">
          <div className="about-content">
            <h2>Regionalismo Puro</h2>
            <p>
              Nada de "você" ou linguajar robótico. O Botchê usa um dicionário de regionalismos 
              gaúchos pra garantir que a experiência seja tri legal e de cair os butiá do bolso.
            </p>
            <div className="stats-mini">
              <div className="stat-item">
                <span className="stat-val">100%</span>
                <span className="stat-label">Bagual</span>
              </div>
              <div className="stat-item">
                <span className="stat-val">Gemini 2.0</span>
                <span className="stat-label">Motor Principal</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-logo">BOTCHÊ</div>
          <p>© 2026 Botchê • Feito com orgulho no Rio Grande do Sul</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
