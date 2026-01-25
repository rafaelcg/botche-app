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
  const topMode = Object.entries(modes).sort((a, b) => b[1] - a[1])[0]?.[0] || 'standard';

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <LayoutDashboard className="text-yellow-500" /> Galpão de Controle
        </h1>
        <p className="text-muted-foreground">Estatísticas da tua lida com o Botchê AI</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prosas Totais</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalChats}</div>
            <p className="text-xs text-muted-foreground">Conversas salvas no galpão</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMessages}</div>
            <p className="text-xs text-muted-foreground">Palavras trocadas na lida</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modo Favorito</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{topMode}</div>
            <Badge variant="secondary" className="mt-1">Preferência do vivente</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status do Motor</CardTitle>
            <Server className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">Operando</div>
            <p className="text-xs text-muted-foreground">Servidores tri de buenas</p>
          </CardContent>
        </Card>
      </div>

      {!user && (
        <Card className="mb-8 border-yellow-500/50 bg-yellow-500/5">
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

      <Card>
        <CardHeader>
          <CardTitle>Histórico Recente</CardTitle>
          <CardDescription>Últimas prosas que tu andou tendo</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {chats.slice(0, 5).map(chat => (
              <div key={chat.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-secondary rounded-full">
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <p className="font-medium">{chat.title}</p>
                    <p className="text-xs text-muted-foreground">Chat ID: {chat.id}</p>
                  </div>
                </div>
                <Badge variant="outline">Gaudério</Badge>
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
  );
};

export default Dashboard;
