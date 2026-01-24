import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Coffee, MessageSquare, ShieldCheck, ArrowRight } from 'lucide-react';
import './LandingPage.css';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <header className="landing-header">
        <div className="logo-container">
          <span className="logo-text">BOTCHÊ</span>
        </div>
        <nav className="landing-nav">
          <button onClick={() => navigate('/chat')} className="nav-btn">Entrar</button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="flag-bg">
            <div className="s-green"></div>
            <div className="s-red"></div>
            <div className="s-yellow"></div>
          </div>
          <div className="hero-badge">A revolução gaúcha chegou na IA</div>
          <h1 className="hero-title">A Inteligência Artificial que fala a <span>tua língua</span>.</h1>
          <p className="hero-subtitle">
            O assistente virtual mais bagual do Rio Grande. Do chimarrão ao costelão, 
            o Botchê tá aqui pra te ajudar na lida, tchê!
          </p>
          <div className="hero-ctas">
            <button className="cta-btn primary" onClick={() => navigate('/chat')}>
              Começar a Prosear <ArrowRight size={20} />
            </button>
            <button className="cta-btn secondary" onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}>
              Ver Funcionalidades
            </button>
          </div>
        </section>

        <section className="features" id="features">
          <div className="feature-card">
            <Coffee className="f-icon" color="#009b3a" />
            <h3>Mate Guru</h3>
            <p>Dicas de quem entende pra preparar aquele chimarrão que não entope nem com reza braba.</p>
          </div>
          <div className="feature-card">
            <Flame className="f-icon" color="#da121a" />
            <h3>Churrasco Master</h3>
            <p>Aprenda os segredos do fogo de chão e como temperar a carne só no sal grosso, sem frescura.</p>
          </div>
          <div className="feature-card">
            <MessageSquare className="f-icon" color="#fde047" />
            <h3>Papo de Galpão</h3>
            <p>Uma prosa boa e autêntica sobre as tradições e regionalismos do nosso estado.</p>
          </div>
        </section>

        <section className="about">
          <h2>Regionalismo Puro</h2>
          <p>
            Nada de "você" ou linguajar robótico. O Botchê usa um dicionário de regionalismos 
            gaúchos pra garantir que a experiência seja tri legal e de cair os butiá do bolso.
          </p>
        </section>
      </main>

      <footer className="landing-footer">
        <p>© 2026 Botchê • Feito com orgulho no Rio Grande do Sul</p>
      </footer>
    </div>
  );
}

export default LandingPage;
