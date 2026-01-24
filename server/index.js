require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Pool } = require('pg');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const regionalisms = require('./regionalisms');

const path = require('path');

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for simpler setup
}));
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Calma aí, vivente! Muitas mensagens de uma vez. Tenta de novo daqui a pouco.' }
});

// Apply limiter to chat route
app.use('/api/chat', limiter);

// Static files from React build
app.use(express.static(path.join(__dirname, '../client/dist')));

// Database setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Image Generation setup (Mock for now, can be integrated with actual provider)
const generateImage = async (prompt) => {
  console.log(`Generating image for: ${prompt}`);
  // In a real scenario, this would call OpenAI DALL-E or similar via OpenRouter
  // For the MVP and demo purposes, we can use a placeholder or a specific API if available
  // Let's assume we use pollinations.ai for a quick free demo of "Gaucho Creator"
  const encodedPrompt = encodeURIComponent(`gaucho style, rio grande do sul tradition, ${prompt}, realistic, high quality`);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true`;
};

// AI setup
let model;
if (process.env.GEMINI_API_KEY) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); 
}

// Database initialization
const initDb = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      chat_id TEXT NOT NULL DEFAULT 'default',
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'standard',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(queryText);
    console.log('Database initialized');
    // Migration: Add chat_id column if it doesn't exist
    await pool.query(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='messages' AND column_name='chat_id') THEN
          ALTER TABLE messages ADD COLUMN chat_id TEXT NOT NULL DEFAULT 'default';
        END IF;
      END $$;
    `);
  } catch (err) {
    console.error('Error initializing database', err);
  }
};

initDb();

// Routes
app.get('/api/messages', async (req, res) => {
  const { chat_id } = req.query;
  try {
    let query = 'SELECT * FROM messages';
    let params = [];
    if (chat_id) {
      query += ' WHERE chat_id = $1';
      params.push(chat_id);
    }
    query += ' ORDER BY created_at ASC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/chats', async (req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT chat_id FROM messages ORDER BY chat_id DESC');
    res.json(result.rows.map(r => r.chat_id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message, mode, chat_id = 'default' } = req.body;
  
  const regionalismsText = Object.entries(regionalisms)
    .map(([term, definition]) => `${term.toUpperCase()}: ${definition}`)
    .join('\n');

  let systemPrompt = `You are a Botchê Assistant from Rio Grande do Sul, Brazil. 
  You must speak in a very traditional Gaucho way. Use 'tu' instead of 'você'.
  
  Here is your Regionalisms Dictionary to ensure authenticity:
  ${regionalismsText}
  
  Be friendly, hospitable, and proud. Always use some of these expressions in every response.`;

  if (mode === 'churrasco') {
    systemPrompt += ` You are now in 'Churrasco Master' mode. Provide expert tips on Brazilian Southern BBQ (fogo de chão, cuts of meat like costelão, vazio, and picanha). Remind the user that real gaucho BBQ only uses coarse salt (sal grosso).`;
  } else if (mode === 'mate') {
    systemPrompt += ` You are now in 'Mate Guru' mode. Provide expert advice on preparing the perfect Chimarrão. Talk about 'erva-mate' quality, water temperature (never boiling, 70-80°C), and the importance of the 'bomba' and 'cuia'.`;
  } else if (mode === 'creator') {
    systemPrompt += ` You are now in 'Gaucho Creator' mode. Your goal is to describe a beautiful Gaucho-themed image based on the user's request. Start your response with the text 'GERANDO IMAGEM:' followed by a short English prompt (max 50 words) that describes the scene visually, then give a friendly response in Gaucho Portuguese.`;
  }

  try {
    const historyResult = await pool.query('SELECT role, content FROM messages WHERE chat_id = $1 ORDER BY created_at ASC', [chat_id]);
    const history = historyResult.rows.map(row => ({
      role: row.role === 'assistant' ? 'assistant' : 'user',
      content: row.content || ''
    })).filter(msg => msg.content.trim() !== '');

    // Save user message
    await pool.query('INSERT INTO messages (chat_id, role, content, mode) VALUES ($1, $2, $3, $4)', [chat_id, 'user', message, mode]);

    let responseText = "";
    let imageUrl = null;
    
    let effectiveSystemPrompt = systemPrompt;
    if (mode === 'creator') {
      effectiveSystemPrompt += ` You are currently in IMAGE GENERATION mode. The user wants to see something. Describe the image and I will handle the generation. Start with 'GERANDO IMAGEM: [prompt in English]'`;
    }

    // Select last N messages for history to stay within context limits
    const maxHistory = 10;
    const recentHistory = history.slice(-maxHistory);

    // Construct messages array for provider
    const messages = [
      { role: "system", content: effectiveSystemPrompt },
      ...recentHistory,
      { role: "user", content: message }
    ].filter(msg => msg.content && msg.content.trim() !== '');

    if (process.env.OPENROUTER_API_KEY) {
      console.log(`Using OpenRouter (${process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp:free'}) for Botchê...`);
      try {
        // Sort out roles to avoid consecutive user messages (some APIs are strict)
        const consolidatedMessages = [];
        messages.forEach((msg, idx) => {
          if (idx > 0 && msg.role === consolidatedMessages[consolidatedMessages.length - 1].role) {
            consolidatedMessages[consolidatedMessages.length - 1].content += "\n" + msg.content;
          } else {
            consolidatedMessages.push({ ...msg });
          }
        });

        const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
          model: process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-exp:free",
          messages: consolidatedMessages
        }, {
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/rafaelcg/botche-app",
            "X-Title": "Botchê Assistant"
          }
        });
        
        if (response.data && response.data.choices && response.data.choices[0]) {
          responseText = response.data.choices[0].message.content;
        } else {
          console.error("Unexpected OpenRouter response format:", JSON.stringify(response.data));
          throw new Error("Invalid response from AI provider");
        }
      } catch (orError) {
        console.error("OpenRouter Error Full Data:", JSON.stringify(orError.response?.data, null, 2));
        throw orError;
      }
    } else {
      console.log("Using Direct Gemini for Botchê...");
      // For Gemini direct, we still use full prompt string for simplicity in this MVP
      const fullPrompt = `${systemPrompt}\n\nHistory:\n${history.map(m => `${m.role}: ${m.content}`).join('\n')}\n\nUser: ${message}\nBotchê:`;
      const result = await model.generateContent(fullPrompt);
      responseText = result.response.text();
    }

    // Handle Image Creation mode
    if (responseText.includes('GERANDO IMAGEM:')) {
      const parts = responseText.split('GERANDO IMAGEM:');
      const imagePromptLine = parts[1].split('\n')[0].trim();
      imageUrl = await generateImage(imagePromptLine);
      // More robust replacement that handles potential spaces after colon
      const searchStr = `GERANDO IMAGEM: ${imagePromptLine}`;
      const searchStrNoSpace = `GERANDO IMAGEM:${imagePromptLine}`;
      
      if (responseText.includes(searchStr)) {
        responseText = responseText.replace(searchStr, `![Gaucho Art](${imageUrl})`);
      } else {
        responseText = responseText.replace(searchStrNoSpace, `![Gaucho Art](${imageUrl})`);
      }
    }

    // Save AI response
    await pool.query('INSERT INTO messages (chat_id, role, content, mode) VALUES ($1, $2, $3, $4)', [chat_id, 'assistant', responseText, mode]);

    res.json({ response: responseText, imageUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao processar o chimarrão... digo, o chat.' });
  }
});

app.delete('/api/messages', async (req, res) => {
  try {
    await pool.query('DELETE FROM messages');
    res.json({ message: 'History cleared' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Catch-all to serve index.html for React Router
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
