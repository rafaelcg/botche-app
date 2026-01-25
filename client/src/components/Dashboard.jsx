import React, { useState } from 'react';
import { 
  Zap, 
  MessageSquare, 
  Trash2, 
  LayoutDashboard, 
  TrendingUp, 
  Server,
  Code
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import './Dashboard.css';

const Dashboard = ({ user, chats, messages }) => {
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
  const positiveWords = ['bom', 'legal', 'massa', 'tri', 'bueno', 'amo', 'gosto', 'feliz', 'ótimo', 'excelente'];
  const negativeWords = ['ruim', 'chato', 'triste', 'mal', 'bah', 'capaz', 'bucha', 'horroroso', 'péssimo'];
  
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
    'vazio', 'fogo de chão', 'estância', 'minuano', 'querência amada'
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
    .slice(0, 10); // Show top 10 terms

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
    }
  ].filter(tip => tip.condition).sort(() => 0.5 - Math.random()).slice(0, 3);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <LayoutDashboard className="text-yellow-500" /> Galpão de Controle
        </h1>
        <p className="text-muted-foreground">Estatísticas da tua lida com o Botchê AI</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="hover:border-green-700/50 transition-colors bg-card-bg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prosas Totais</CardTitle>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalChats}</div>
            <p className="text-xs text-muted-foreground">Conversas salvas no galpão</p>
          </CardContent>
        </Card>

        <Card className="hover:border-red-700/50 transition-colors bg-card-bg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMessages}</div>
            <p className="text-xs text-muted-foreground">Palavras trocadas na lida</p>
          </CardContent>
        </Card>

        <Card className="hover:border-yellow-500/50 transition-colors bg-card-bg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modo Favorito</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{topModeDisplay}</div>
            <Badge variant="premium" className="mt-1">Preferência do vivente</Badge>
          </CardContent>
        </Card>

        <Card className="hover:border-blue-500/50 transition-colors bg-card-bg">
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

          <Card className="bg-card-bg">
            <CardHeader>
              <CardTitle>Histórico Recente</CardTitle>
              <CardDescription>Últimas prosas que tu andou tendo</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {chats.slice(0, 5).map(chat => (
                  <div key={chat.id} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-secondary rounded-full">
                        <MessageSquare size={16} />
                      </div>
                      <div>
                        <p className="font-medium">{chat.title}</p>
                        <p className="text-xs text-muted-foreground">Chat ID: {chat.id}</p>
                      </div>
                    </div>
                    <Badge variant="gaucho">Gaudério</Badge>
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

          <Card className="bg-card-bg">
            <CardHeader>
              <CardTitle>Regionalismos Detectados</CardTitle>
              <CardDescription>As expressões gaúchas que o Botchê mais usou contigo</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {topRegionalisms.length > 0 ? topRegionalisms.map(([term, count]) => (
                  <div key={term} className="flex items-center gap-2 bg-secondary/30 px-3 py-1.5 rounded-full border border-white/5">
                    <span className="font-bold text-yellow-500 uppercase tracking-tighter">{term}</span>
                    <span className="text-xs text-muted-foreground">{count}x</span>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground italic">Nenhuma expressão detectada ainda, tchê!</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card-bg">
            <CardHeader>
              <CardTitle>Sentimento da Prosa</CardTitle>
              <CardDescription>Análise do teu astral nas conversas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-3xl font-bold text-green-500">{posPercentage}%</span>
                    <span className="ml-2 text-sm text-muted-foreground italic">Positividade</span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Baseado em palavras-chave</p>
                  </div>
                </div>
                <Progress value={posPercentage} className="h-3 bg-red-500/20" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Amargo (Negativo)</span>
                  <span>Bueno (Positivo)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-green-900/10 border-green-700/30">
            <CardHeader>
              <CardTitle className="text-green-500">Dica do Galpão</CardTitle>
              <CardDescription>Para uma melhor experiência</CardDescription>
            </CardHeader>
            <CardContent className="text-sm space-y-4">
              {tips.map((tip, idx) => (
                <div key={idx} className={`p-3 bg-${tip.color}-500/5 rounded-lg border border-${tip.color}-500/20`}>
                  <p className={`font-bold text-${tip.color}-400 mb-1`}>{tip.title}</p>
                  <p className="text-muted-foreground">{tip.desc}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="mt-8 flex justify-center">
        <p className="text-xs text-muted-foreground italic">
          "O Rio Grande nos une, o Botchê nos ajuda na lida."
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
