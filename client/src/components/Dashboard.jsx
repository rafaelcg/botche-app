import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  MessageSquare, 
  Trash2, 
  LayoutDashboard, 
  TrendingUp, 
  Server,
  Code,
  Activity,
  Globe,
  Database,
  Star,
  Trophy,
  History,
  Sparkles
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import './Dashboard.css';

const Dashboard = ({ user, chats, messages, isLexiconOpen }) => {
  const [healthStatus, setHealthStatus] = useState({ status: 'Verificando...', latency: null });
  const [dbStatus, setDbStatus] = useState('Verificando...');

  useEffect(() => {
    const checkHealth = async () => {
      const start = Date.now();
      try {
        const res = await fetch('/health');
        const data = await res.json();
        const latency = Date.now() - start;
        setHealthStatus({ status: 'Bueno (Online)', latency: `${latency}ms` });
        setDbStatus('Conectado 🐎');
      } catch (err) {
        setHealthStatus({ status: 'Fora do Ar ❌', latency: '-' });
        setDbStatus('Desconectado');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Every 30s
    return () => clearInterval(interval);
  }, []);

  // Stats calculation
  const totalMessages = messages.length;
  const totalChats = chats.length;
  const guestLimit = 10;
  const guestUsage = parseInt(localStorage.getItem('botche_guest_count') || '0');
  const usagePercentage = (guestUsage / guestLimit) * 100;

  // Most used mode (simple count from messages)
  const modes = messages.reduce((acc, msg) => {
    if (msg.mode) acc[msg.mode] = (acc[msg.mode] || 0) + 1;
    return acc;
  }, {});
  
  const modeDisplayNames = {
    standard: 'Padrão 🧉',
    churrasco: 'Assado 🔥',
    mate: 'Chimarrão 🍃',
    politicagem: 'Politicagem 📜',
    creator: 'Artesão 🎨',
    poeta: 'Poeta ✍️',
    tradicionalista: 'Tradicionalista 🐎'
  };

  const topMode = Object.entries(modes).sort((a, b) => b[1] - a[1])[0]?.[0] || 'standard';
  const topModeDisplay = modeDisplayNames[topMode] || topMode;

  // Sentiment Analysis (Heuristic based on keywords)
  const positiveWords = ['bom', 'legal', 'massa', 'tri', 'bueno', 'amo', 'gosto', 'feliz', 'ótimo', 'excelente', 'show', 'top'];
  const negativeWords = ['ruim', 'chato', 'triste', 'mal', 'bah', 'capaz', 'bucha', 'horroroso', 'péssimo', 'lento', 'bug'];
  
  const sentiment = messages.reduce((acc, msg) => {
    if (msg.role === 'user') {
      const content = msg.content.toLowerCase();
      positiveWords.forEach(word => { if (content.includes(word)) acc.pos++; });
      negativeWords.forEach(word => { if (content.includes(word)) acc.neg++; });
    }
    return acc;
  }, { pos: 0, neg: 0 });

  const totalSentiment = sentiment.pos + sentiment.neg || 1;
  const posPercentage = Math.round((sentiment.pos / totalSentiment) * 100);

  // Detect regionalisms used in messages
  const regionalismList = [
    'bah', 'tchê', 'tri', 'capaz', 'bueno', 'vivente', 'lida', 'mateando', 
    'pila', 'guria', 'guri', 'bucha', 'bagual', 'cusco', 'querência', 'pampa',
    'pajada', 'décima', 'estrofe', 'rima', 'galpão', 'apear', 'encilha', 'chimarrão',
    'bombacha', 'chiripá', 'guaiaca', 'lenço', 'boleadeira', 'asado', 'costela',
    'vazio', 'fogo de chão', 'estância', 'minuano', 'querência amada', 'entonce',
    'ala-pucha', 'medonho', 'quebra-costela', 'china', 'chinoca', 'prendas', 'bagualismo',
    'peão', 'patrão', 'tropeiro', 'bolicho', 'entrevero', 'coxilha', 'arroio', 'gaita',
    'pingo', 'bombacha', 'chiripá', 'poncho', 'estancieiro', 'querência amada', 'pampeano'
  ];

  const regionalismsUsed = messages.reduce((acc, msg) => {
    if (msg.role === 'assistant') {
      const content = msg.content.toLowerCase();
      regionalismList.forEach(term => {
        // Use word boundary to avoid false positives (e.g., "pilar" matching "pila")
        const regex = new RegExp(`\\b${term}\\b`, 'gi');
        const matches = content.match(regex);
        if (matches) {
          acc[term] = (acc[term] || 0) + matches.length;
        }
      });
    }
    return acc;
  }, {});

  const topRegionalisms = Object.entries(regionalismsUsed)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15); // Show top 15 terms

  // Regionalism Title Based on Count
  const regionalismCount = Object.values(regionalismsUsed).reduce((a, b) => a + b, 0);
  let gauderioLevel = "Visitante";
  let gauderioIcon = "🚶";
  
  if (regionalismCount > 5) { gauderioLevel = "Guri de Estância"; gauderioIcon = "👦"; }
  if (regionalismCount > 20) { gauderioLevel = "Peão Caseiro"; gauderioIcon = "🐎"; }
  if (regionalismCount > 50) { gauderioLevel = "Gaudério de Respeito"; gauderioIcon = "⚔️"; }
  if (regionalismCount > 100) { gauderioLevel = "Patrão do Galpão"; gauderioIcon = "👑"; }
  if (regionalismCount > 200) { gauderioLevel = "Lenda do Pampa"; gauderioIcon = "🌟"; }
  if (regionalismCount > 300) { gauderioLevel = "Gaudério de Raça"; gauderioIcon = "🥩"; }

  // Statistics for Charts
  const messagesByDay = messages.reduce((acc, msg) => {
    const date = new Date(msg.created_at || Date.now()).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const last7Days = Object.entries(messagesByDay)
    .sort((a, b) => new Date(b[0]) - new Date(a[0]))
    .slice(0, 7)
    .reverse();

  // Dynamic Tips Logic
  const tips = [
    {
      title: 'Pajadas e Décimas',
      desc: 'Usa o modo **Poeta** para receber respostas rimadas sobre a nossa terra.',
      color: 'green',
      condition: !modes.poeta
    },
    {
      title: 'Tradição Pura',
      desc: 'O modo **Tradicionalista** é mestre em história e cultura dos CTGs.',
      color: 'red',
      condition: !modes.tradicionalista
    },
    {
      title: 'Artesão Digital',
      desc: 'Pede "Gera uma imagem de..." para o Botchê desenhar a tua ideia.',
      color: 'yellow',
      condition: !modes.creator
    },
    {
      title: 'Conecte seu Galpão',
      desc: 'Faz login para salvar tuas prosas para sempre e remover o limite de mensagens.',
      color: 'blue',
      condition: !user
    },
    {
      title: 'Dicionário Gaudério',
      desc: 'Clica no botão **Léxico** lá em cima para aprender o significado de cada termo.',
      color: 'green',
      condition: true
    },
    {
      title: 'Melhorando o Mate',
      desc: 'Usa o modo **Chimarrão** para aprender a preparar o melhor amargo da querência.',
      color: 'green',
      condition: !modes.mate
    },
    {
      title: 'Politicagem Farroupilha',
      desc: 'Debata os ideais da Revolução no modo **Politicagem**.',
      color: 'yellow',
      condition: !modes.politicagem
    }
  ].filter(tip => tip.condition).sort(() => 0.5 - Math.random()).slice(0, 4);

  // Missions Logic
  const missions = [
    { id: 'first_prosa', name: 'Primeira Prosa', done: totalMessages > 0, icon: '🧉', desc: 'Iniciou a lida com o Botchê.' },
    { id: 'master_fire', name: 'Mestre do Fogo', done: (modes.churrasco || 0) > 0, icon: '🔥', desc: 'Usou o modo Assado.' },
    { id: 'bitter_mate', name: 'Mate Amargo', done: (modes.mate || 0) > 0, icon: '🧉', desc: 'Aprendeu sobre o chimarrão.' },
    { id: 'poet', name: 'Poeta do Pampa', done: (modes.poeta || 0) > 0, icon: '✍️', desc: 'Falou com o Poeta.' },
    { id: 'tradicion', name: 'Guardião da Chama', done: (modes.tradicionalista || 0) > 0, icon: '🐎', desc: 'Falou com o Tradicionalista.' },
    { id: 'artisan', name: 'Artesão Digital', done: (modes.creator || 0) > 0, icon: '🎨', desc: 'Gerou uma imagem.' },
    { id: 'farrapo', name: 'Farrapo Invicto', done: (modes.politicagem || 0) > 0, icon: '📜', desc: 'Debateu no modo Politicagem.' },
    { id: 'early_bird', name: 'Madrugador', done: messages.some(m => {
      const hour = new Date(m.created_at || Date.now()).getHours();
      return hour >= 5 && hour <= 8;
    }), icon: '🌅', desc: 'Mandou mensagem entre 5h e 8h.' },
    { id: 'gauderio', name: 'Gaudério de Respeito', done: regionalismCount > 50, icon: '⚔️', desc: '50+ regionalismos detectados.' },
    { id: 'legend', name: 'Lenda do Pampa', done: regionalismCount > 200, icon: '🌟', desc: '200+ regionalismos detectados.' },
    { id: 'optimist', name: 'Astral Bueno', done: posPercentage > 80 && totalMessages >= 5, icon: '✨', desc: 'Manteve a positividade alta.' },
    { id: 'lexicographer', name: 'Dicionarista', done: isLexiconOpen, icon: '📖', desc: 'Abriu o Léxico para estudar.' },
    { id: 'native_talker', name: 'Gaudério de Raça', done: regionalismCount > 300, icon: '🥩', desc: '300+ regionalismos detectados.' },
  ];

  const completedMissions = missions.filter(m => m.done).length;
  const missionsProgress = (completedMissions / missions.length) * 100;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <LayoutDashboard className="text-yellow-500" /> Galpão de Controle
        </h1>
        <p className="text-muted-foreground">Estatísticas da tua lida com o Botchê AI</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="hover:border-green-700/50 transition-colors bg-card-bg p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prosas Totais</CardTitle>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalChats}</div>
            <p className="text-xs text-muted-foreground">Conversas salvas no galpão</p>
          </CardContent>
        </Card>

        <Card className="hover:border-red-700/50 transition-colors bg-card-bg p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMessages}</div>
            <p className="text-xs text-muted-foreground">Palavras trocadas na lida</p>
          </CardContent>
        </Card>

        <Card className="hover:border-yellow-500/50 transition-colors bg-card-bg p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modo Favorito</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{topModeDisplay}</div>
            <Badge variant="premium" className="mt-1">Preferência do vivente</Badge>
          </CardContent>
        </Card>

        <Card className="hover:border-blue-500/50 transition-colors bg-card-bg p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status do Motor</CardTitle>
            <Server className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">Operando</div>
            <p className="text-xs text-muted-foreground">Servidores tri de buenas</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 space-y-8">
          {!user && (
            <Card className="border-yellow-500/50 bg-yellow-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="text-yellow-600" /> Cota de Visitante
                </CardTitle>
                <CardDescription>
                  Tu tem um limite de 10 mensagens como visitante. Conecta teu galpão pra liberar geral!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uso da cota</span>
                    <span className="font-bold">{guestUsage} / {guestLimit}</span>
                  </div>
                  <Progress value={usagePercentage} className="h-2" />
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="bg-card-bg border-blue-500/20 shadow-lg shadow-blue-500/5 p-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="text-blue-500" size={18} /> Monitoramento da Estância
              </CardTitle>
              <CardDescription>Observabilidade em tempo real do sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-secondary/20 rounded-lg border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Status API</p>
                  <p className="text-lg font-bold flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${healthStatus.status.includes('Bueno') ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`}></span>
                    {healthStatus.status}
                  </p>
                </div>
                <div className="p-3 bg-secondary/20 rounded-lg border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Latência</p>
                  <p className="text-lg font-bold text-yellow-500">{healthStatus.latency || '-'}</p>
                </div>
                <div className="p-3 bg-secondary/20 rounded-lg border border-white/5">
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Base de Dados</p>
                  <p className="text-lg font-bold">{dbStatus}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Globe size={12} /> Região: Railway (US-East)
                </div>
                <div className="flex items-center gap-1">
                  <Database size={12} /> Engine: PostgreSQL
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card-bg border-yellow-500/20">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg">Gaudério Level</CardTitle>
                  <CardDescription>Classificação por regionalismos</CardDescription>
                </div>
                <div className="text-3xl">{gauderioIcon}</div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-yellow-500 mb-1">{gauderioLevel}</div>
                <p className="text-xs text-muted-foreground mb-4">{regionalismCount} termos detectados na prosa</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] uppercase tracking-tighter text-muted-foreground">
                    <span>Visitante</span>
                    <span>Lenda</span>
                  </div>
                  <Progress value={Math.min((regionalismCount / 300) * 100, 100)} className="h-1.5 bg-yellow-500/10" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card-bg border-green-500/20">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg">Sentimento</CardTitle>
                  <CardDescription>Astral das conversas</CardDescription>
                </div>
                <Star className="text-green-500" size={20} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500 mb-1">{posPercentage}%</div>
                <p className="text-xs text-muted-foreground mb-4">Índice de positividade</p>
                <Progress value={posPercentage} className="h-1.5 bg-red-500/20" />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card-bg p-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Regionalismos Detectados</CardTitle>
                <CardDescription>As expressões gaúchas que o Botchê mais usou contigo</CardDescription>
              </div>
              <Trophy className="text-yellow-500" size={20} />
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {topRegionalisms.length > 0 ? topRegionalisms.map(([term, count]) => (
                  <div key={term} className="flex items-center gap-2 bg-secondary/30 px-4 py-2 rounded-full border border-white/5 hover:bg-secondary/50 transition-colors">
                    <span className="font-bold text-yellow-500 uppercase tracking-tighter text-xs">{term}</span>
                    <span className="text-[10px] text-muted-foreground">{count}x</span>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground italic">Nenhuma expressão detectada ainda, tchê!</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card-bg p-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Histórico de Prosas</CardTitle>
                <CardDescription>Últimas interações no galpão</CardDescription>
              </div>
              <History className="text-muted-foreground" size={20} />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {chats.slice(0, 5).map(chat => (
                  <div key={chat.id} className="flex items-center justify-between group p-2 hover:bg-white/5 rounded-lg transition-colors border-b border-white/5 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-secondary/50 rounded-lg">
                        <MessageSquare size={14} className="text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{chat.title}</p>
                        <p className="text-[10px] text-muted-foreground">ID: {chat.id}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] opacity-50">Ativa</Badge>
                  </div>
                ))}
                {chats.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    Ainda não tem história pra contar, vivente.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-green-900/10 border-green-700/30">
            <CardHeader>
              <CardTitle className="text-green-500 text-lg flex items-center gap-2">
                <Sparkles size={16} /> Dica do Galpão
              </CardTitle>
              <CardDescription>Para uma melhor experiência</CardDescription>
            </CardHeader>
            <CardContent className="text-sm space-y-4">
              {tips.map((tip, idx) => (
                <div key={idx} className={`p-3 bg-white/5 rounded-lg border border-white/10 hover:border-green-500/30 transition-all`}>
                  <p className={`font-bold text-green-400 mb-1 flex items-center gap-1`}>
                    <Zap size={10} /> {tip.title}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{tip.desc}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-card-bg border-yellow-500/10 p-4">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg">Missões</CardTitle>
                  <CardDescription>Progresso na lida</CardDescription>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold text-yellow-500">{completedMissions}/{missions.length}</span>
                </div>
              </div>
              <Progress value={missionsProgress} className="h-1.5 mt-2 bg-yellow-500/10 shadow-[0_0_5px_rgba(234,179,8,0.1)]" />
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {missions.map((mission, idx) => (
                  <div key={idx} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border transition-all ${mission.done ? 'bg-yellow-500/10 border-yellow-500/50 grayscale-0' : 'bg-secondary/20 border-white/5 grayscale opacity-40'}`}>
                        {mission.icon}
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${mission.done ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {mission.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{mission.desc}</p>
                      </div>
                    </div>
                    {mission.done ? (
                      <Badge variant="success" className="bg-green-500/20 text-green-500 border-green-500/20 text-[10px] px-2">OK</Badge>
                    ) : (
                      <Badge variant="outline" className="opacity-30 text-[10px] px-2">Pendente</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-secondary/20 border-white/5">
            <CardContent className="pt-6">
               <div className="text-center space-y-2">
                 <p className="text-xs text-muted-foreground italic">"O Rio Grande nos une, o Botchê nos ajuda na lida."</p>
                 <div className="flex justify-center gap-1">
                   <div className="w-4 h-1 bg-green-600 rounded-full"></div>
                   <div className="w-4 h-1 bg-red-600 rounded-full"></div>
                   <div className="w-4 h-1 bg-yellow-400 rounded-full"></div>
                 </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
