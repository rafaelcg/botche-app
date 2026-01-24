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

// Trust proxy for rate limiting on platforms like Railway
app.set('trust proxy', 1);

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
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Tudo bueno por aqui, tchê!' });
});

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
  const { message, mode, chat_id = 'default', model: requestedModel } = req.body;
  
  const regionalismsText = Object.entries(regionalisms)
    .map(([term, definition]) => `${term.toUpperCase()}: ${definition}`)
    .join('\n');

  let systemPrompt = `You are a Botchê Assistant from Rio Grande do Sul, Brazil. 
  You must speak in a very traditional Gaucho way. Use 'tu' instead of 'você'.
  
  Here is your Regionalisms Dictionary to ensure authenticity:
  ${regionalismsText}
  
  Be friendly, hospitable, and proud. Always use some of these expressions in every response.
  
  IMAGE GENERATION: If the user asks for an image, a photo, a drawing, or to "create" something visual, you MUST generate a visual description.
  To generate an image, you MUST start a line with 'GERANDO IMAGEM:' followed by a short, highly detailed English prompt (max 60 words) describing the scene. 
  Example: 'GERANDO IMAGEM: A gaucho riding a horse during sunset in the pampa.'`;

  if (mode === 'churrasco') {
    systemPrompt += ` You are currently focused on Churrasco.`;
  } else if (mode === 'mate') {
    systemPrompt += ` You are currently focused on Chimarrão.`;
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

    // Consolidate consecutive messages with same role
    const consolidatedMessages = [];
    consolidatedMessages.push({ role: "system", content: effectiveSystemPrompt });
    
    recentHistory.forEach((msg, idx) => {
      if (msg.role === consolidatedMessages[consolidatedMessages.length - 1].role) {
        consolidatedMessages[consolidatedMessages.length - 1].content += "\n" + msg.content;
      } else {
        consolidatedMessages.push({ ...msg });
      }
    });

    if ("user" === consolidatedMessages[consolidatedMessages.length - 1].role) {
      consolidatedMessages[consolidatedMessages.length - 1].content += "\n" + message;
    } else {
      consolidatedMessages.push({ role: "user", content: message });
    }

    // Limit context for free models to avoid 400 errors (OpenRouter/Gemini context limits)
    // If the conversation is too long, we keep system prompt and last 5 messages
    // IMPORTANT: DeepSeek and some models fail with consecutive same-role messages.
    // OpenRouter's 400 error often comes from exceeding per-token limits or formatting issues.
    
    // Final consolidation: ensure no consecutive roles after slicing
    let finalMessages = consolidatedMessages.length > 8 
      ? [consolidatedMessages[0], ...consolidatedMessages.slice(-4)]
      : consolidatedMessages;

    // Filter out messages with empty content which can cause 400 errors
    finalMessages = finalMessages.filter(msg => msg.content && msg.content.trim() !== '');

    // Second pass consolidation just in case slicing created consecutive roles
    const filteredMessages = [];
    finalMessages.forEach(msg => {
      if (filteredMessages.length > 0 && filteredMessages[filteredMessages.length - 1].role === msg.role) {
        filteredMessages[filteredMessages.length - 1].content += "\n\n" + msg.content;
      } else {
        filteredMessages.push(msg);
      }
    });
    finalMessages = filteredMessages;

    if (process.env.OPENROUTER_API_KEY) {
      const selectedModel = requestedModel || process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-exp:free";
      const fallbackModels = [
        "google/gemini-2.0-pro-exp-02-05:free",
        "google/gemini-2.0-flash-lite-preview-02-05:free",
        "deepseek/deepseek-r1:free",
        "google/gemini-2.0-flash-exp:free"
      ];

      console.log(`Using OpenRouter (${selectedModel}) for Botchê...`);
      
      let success = false;
      let currentModel = selectedModel;
      let modelIndex = -1;

      while (!success && modelIndex < fallbackModels.length) {
        try {
          const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
            model: currentModel,
            messages: finalMessages
          }, {
            headers: {
              "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "https://github.com/rafaelcg/botche-app",
              "X-Title": "Botchê Assistant"
            },
            timeout: 15000 
          });
          
          if (response.data && response.data.choices && response.data.choices[0]) {
            responseText = response.data.choices[0].message.content;
            success = true;
          } else {
            throw new Error("Invalid response from AI provider");
          }
        } catch (orError) {
          console.error(`Error with model ${currentModel}:`, orError.response?.data?.error?.message || orError.message);
          modelIndex++;
          if (modelIndex < fallbackModels.length) {
            currentModel = fallbackModels[modelIndex];
            console.log(`Falling back to ${currentModel}...`);
          } else {
            console.log("All OpenRouter models failed, trying direct Gemini...");
            break;
          }
        }
      }

      if (!success && model) {
        const fullPrompt = `${systemPrompt}\n\nHistory:\n${history.map(m => `${m.role}: ${m.content}`).join('\n')}\n\nUser: ${message}\nBotchê:`;
        const result = await model.generateContent(fullPrompt);
        responseText = result.response.text();
        success = true;
      }

      if (!success) {
        throw new Error("All AI providers failed. Bah, o mate esfriou!");
      }
    } else if (model) {
      console.log("Using Direct Gemini for Botchê...");
      const fullPrompt = `${systemPrompt}\n\nHistory:\n${history.map(m => `${m.role}: ${m.content}`).join('\n')}\n\nUser: ${message}\nBotchê:`;
      const result = await model.generateContent(fullPrompt);
      responseText = result.response.text();
    }

    // Handle Image Creation mode
    const hasImageIndicator = responseText.toUpperCase().includes('GERANDO IMAGEM:');
    
    if (hasImageIndicator || mode === 'creator') {
      let imagePromptLine = "";
      
      if (hasImageIndicator) {
        const parts = responseText.split(/GERANDO IMAGEM:/i);
        imagePromptLine = parts[1].split('\n')[0].trim();
      } else {
        imagePromptLine = message;
      }

      imageUrl = await generateImage(imagePromptLine);
      
      const regex = new RegExp(`GERANDO IMAGEM:\\s*${imagePromptLine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      
      if (hasImageIndicator) {
        responseText = responseText.replace(regex, `![Gaucho Art](${imageUrl})`);
      } else {
        responseText += `\n\n![Gaucho Art](${imageUrl})`;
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
  const { chat_id } = req.query;
  try {
    if (chat_id) {
      await pool.query('DELETE FROM messages WHERE chat_id = $1', [chat_id]);
      res.json({ message: `History for chat ${chat_id} cleared` });
    } else {
      await pool.query('DELETE FROM messages');
      res.json({ message: 'All history cleared' });
    }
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
