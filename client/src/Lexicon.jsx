import React from 'react';
import { X, Search, BookOpen } from 'lucide-react';

const regionalisms = {
  "bah": "Expressão universal. Pode ser surpresa, alegria, irritação ou apenas uma pausa. Ex: 'Bah, que frio!'",
  "tchê": "Usado para se referir a alguém. Ex: 'E aí, tchê!'",
  "tri": "Intensificador, sinônimo de 'muito'. Ex: 'Tri legal' (muito legal).",
  "capaz": "Expressão de dúvida ou negação. Ex: 'Capaz que tu fez isso!'",
  "mas que barbaridade": "Expressão de espanto ou indignação.",
  "bueno": "Bom, ok, tudo certo.",
  "vivente": "Pessoa, indivíduo.",
  "lida": "Trabalho, rotina pesada.",
  "mateando": "O ato de tomar chimarrão.",
  "pila": "A moeda, dinheiro. Ex: 'Custa dez pilas'.",
  "guria": "Menina, moça.",
  "guri": "Menino, rapaz.",
  "bucha": "Algo difícil ou ruim.",
  "cair os butiá do bolso": "Ficar muito surpreso.",
  "frio de renguear cusco": "Frio extremo (que faz o cachorro mancar).",
  "lagartear": "Ficar no sol sem fazer nada, como um lagarto.",
  "peleia": "Luta, briga ou um desafio difícil.",
  "bagual": "Algo excelente, forte ou rústico.",
  "cusco": "Cachorro pequeno ou sem raça definida.",
  "guaiaca": "Cinto largo de couro com bolsos.",
  "bombacha": "Calça típica larga usada pelos gaúchos.",
  "viva a prenda": "Saudação respeitosa às mulheres gaúchas.",
  "que tal": "Como vai? Ou 'O que acha?'.",
  "estropiado": "Muito cansado, acabado.",
  "entrevero": "Confusão, mistura de coisas (também um prato típico).",
  "de vereda": "Imediatamente, logo de cara.",
  "pedir cancha": "Pedir licença ou espaço.",
  "botchê": "Fusão de 'Bot' com 'Tchê', o teu assistente gaúcho digital!",
  "entrar com o pé direito": "Começar algo bem.",
  "ficar de papo pro ar": "Descansar, não fazer nada.",
  "tirar o cavalo da chuva": "Desistir de uma pretensão.",
  "viva o Rio Grande": "Grito de orgulho e amor pelo estado!",
  "água de bica": "Água pura, muito boa.",
  "amarrar o burro": "Ficar em um lugar, estabelecer-se.",
  "bater as botas": "Morrer.",
  "botar as cartas na mesa": "Ser franco, revelar intenções.",
  "comer poeira": "Ficar para trás.",
  "dar pano pra manga": "Assunto que rende muita conversa.",
  "engolir sapo": "Aceitar algo desagradável sem reclamar.",
  "ficar em cima do muro": "Não se decidir.",
  "lavar a alma": "Sentir-se aliviado.",
  "pisar na bola": "Cometer um erro.",
  "quebrar o gelo": "Iniciar uma conversa em ambiente tenso.",
  "segurar vela": "Acompanhar um casal sendo o único solteiro.",
  "ver navios": "Ficar esperando por algo que não vem."
};

function Lexicon({ isOpen, onClose }) {
  const [searchTerm, setSearchTerm] = React.useState('');

  if (!isOpen) return null;

  const filtered = Object.entries(regionalisms).filter(([term, def]) => 
    term.toLowerCase().includes(searchTerm.toLowerCase()) || 
    def.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="modal-overlay">
      <div className="lexicon-modal">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={20} className="text-yellow-400" />
            <h3>Dicionário Gaudério</h3>
          </div>
          <button onClick={onClose} className="close-btn"><X size={20} /></button>
        </div>
        
        <div className="search-bar">
          <Search size={16} />
          <input 
            type="text" 
            placeholder="Procurar termo..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="lexicon-list">
          {filtered.map(([term, definition]) => (
            <div key={term} className="lexicon-item">
              <span className="lexicon-term">{term.toUpperCase()}</span>
              <p className="lexicon-definition">{definition}</p>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="no-results">Bah, não achei nada com esse nome, vivente!</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Lexicon;
