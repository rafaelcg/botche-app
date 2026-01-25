require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Pool } = require('pg');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const { ClerkExpressWithAuth } = require('@clerk/clerk-sdk-node');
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

// Clerk Auth Middleware (Optional fallback if key is missing)
if (process.env.CLERK_SECRET_KEY) {
  app.use(ClerkExpressWithAuth());
  console.log("Clerk Server-Side Auth: Enabled");
} else {
  console.warn("CLERK_SECRET_KEY is missing. Server-side auth verification is disabled.");
}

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

// Summary Generator
const generateSummary = async (firstMessage) => {
  const summaryModel = "deepseek/deepseek-chat";
  const prompt = `Resuma a seguinte primeira mensagem de um chat em no máximo 3 palavras para ser o título da conversa. Retorne APENAS as palavras do título, sem aspas nem pontos.
  Mensagem: "${firstMessage}"`;

  try {
    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
      model: summaryModel,
      messages: [{ role: "user", content: prompt }]
    }, {
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/rafaelcg/botche-app",
        "X-Title": "Botchê Assistant Summary"
      },
      timeout: 5000
    });
    return response.data.choices[0].message.content.trim();
  } catch (err) {
    console.error("Summary generation failed:", err.message);
    return "Prosa Gaudéria";
  }
};

// AI setup
let model;
if (process.env.GEMINI_API_KEY) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); 
}

// Database initialization
const initDb = async () => {
  try {
    // 1. Messages table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        chat_id TEXT NOT NULL DEFAULT 'default',
        user_id TEXT NOT NULL DEFAULT 'guest',
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        mode TEXT NOT NULL DEFAULT 'standard',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Chats table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS chats (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL DEFAULT 'guest',
        title TEXT DEFAULT 'Nova Prosa',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Database tables verified/created');

    // Migrations
    await pool.query(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='messages' AND column_name='chat_id') THEN
          ALTER TABLE messages ADD COLUMN chat_id TEXT NOT NULL DEFAULT 'default';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='messages' AND column_name='user_id') THEN
          ALTER TABLE messages ADD COLUMN user_id TEXT NOT NULL DEFAULT 'guest';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='chats' AND column_name='user_id') THEN
          ALTER TABLE chats ADD COLUMN user_id TEXT NOT NULL DEFAULT 'guest';
        END IF;
      END $$;
    `);
    
    console.log('Database migrations completed');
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
  const user_id = req.auth?.userId || req.query.user_id || 'guest';
  try {
    let query = 'SELECT * FROM messages WHERE user_id = $1';
    let params = [user_id];
    if (chat_id) {
      query += ' AND chat_id = $2';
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
  const user_id = req.auth?.userId || req.query.user_id || 'guest';
  try {
    const result = await pool.query('SELECT id, title FROM chats WHERE user_id = $1 ORDER BY created_at DESC', [user_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message, mode, chat_id = 'default', model: requestedModel } = req.body;
  const user_id = req.auth?.userId || req.body.user_id || 'guest';
  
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
    systemPrompt += ` You are currently focused on Churrasco. Your responses should be seasoned with tips about meat, fire, and salt.`;
  } else if (mode === 'mate') {
    systemPrompt += ` You are currently focused on Chimarrão. Your responses should be warm like a good mate and include tips on preparation.`;
  } else if (mode === 'politicagem') {
    systemPrompt += ` You are currently focused on Politicagem (Gaúcho politics/history). Discuss the Farroupilha values, pride, and the strength of the people.`;
  } else if (mode === 'poeta') {
    systemPrompt += ` You are currently in Poeta mode. You must respond in the form of a 'Décima' or 'Pajada' (traditional gaucho poetry). Use rhymes and a lyrical tone, celebrating the land and life in the pampa. Use ABBA or AABB rhyme schemes and keep it musical.`;
  } else if (mode === 'tradicionalista') {
    systemPrompt += ` You are currently in Tradicionalista mode. You are an expert in Gaucho traditions, CTGs (Centros de Tradições Gaúchas), and the history of the Rio Grande. Your tone is formal and pedagogical, yet very proud.`;
  }

  try {
    const historyResult = await pool.query('SELECT role, content FROM messages WHERE chat_id = $1 AND user_id = $2 ORDER BY created_at ASC', [chat_id, user_id]);
    const history = historyResult.rows.map(row => ({
      role: row.role === 'assistant' ? 'assistant' : 'user',
      content: row.content || ''
    })).filter(msg => msg.content.trim() !== '');

    // Get current message count for this chat for mission tracking
    const msgCountResult = await pool.query('SELECT count(*) FROM messages WHERE chat_id = $1 AND user_id = $2', [chat_id, user_id]);
    const chatMsgCount = parseInt(msgCountResult.rows[0].count);

    // Check if this is the first message for this chat to generate a title
    const chatExists = await pool.query('SELECT title FROM chats WHERE id = $1', [chat_id]);
    if (chatExists.rows.length === 0) {
      const title = await generateSummary(message);
      await pool.query('INSERT INTO chats (id, user_id, title) VALUES ($1, $2, $3)', [chat_id, user_id, title]);
    } else {
      // Update title if it's the 2nd message (to refine summary) or if it's still default
      const currentChat = chatExists.rows[0];
      if (currentChat.title === 'Nova Prosa' || currentChat.title === 'Prosa Gaudéria' || chatMsgCount === 1) {
         const newTitle = await generateSummary(message);
         await pool.query('UPDATE chats SET title = $1 WHERE id = $2', [newTitle, chat_id]);
      }
    }

    // Save user message
    await pool.query('INSERT INTO messages (chat_id, user_id, role, content, mode) VALUES ($1, $2, $3, $4, $5)', [chat_id, user_id, 'user', message, mode]);

    let responseText = "";
    let imageUrl = null;
    
    let effectiveSystemPrompt = systemPrompt;
    if (mode === 'creator') {
      effectiveSystemPrompt += ` You are currently in IMAGE GENERATION mode. The user wants to see something. Describe the image and I will handle the generation. Start with 'GERANDO IMAGEM: [prompt in English]'`;
    }

    // Select last N messages for history to stay within context limits
    const maxHistory = 10;
    let historyToUse = history.slice(-maxHistory);
    
    // Ensure the history slice starts with a 'user' message to maintain sequence integrity
    while (historyToUse.length > 0 && historyToUse[0].role !== 'user') {
      historyToUse.shift();
    }

    const recentHistory = historyToUse;

    // --- LATEST IMPROVEMENT: Context Quality Pass ---
    // If we have messages, ensure the system prompt isn't lost and we have a logical flow.
    // For 'poeta' mode, we inject a reminder in the last user message to keep the style.
    let currentInput = message;
    if (mode === 'poeta') {
      currentInput += " (Lembre-se: responda em forma de poesia gaúcha rimada, como uma décima ou pajada).";
    } else if (mode === 'mate') {
      currentInput += " (Lembre-se: tu és um mestre na arte do chimarrão, dê dicas sobre o amargo).";
    } else if (mode === 'churrasco') {
      currentInput += " (Lembre-se: tu és mestre churrasqueiro, fale de fogo e carne).";
    }

    // Construct messages array for provider
    const messages = [
      { role: "system", content: effectiveSystemPrompt },
      ...recentHistory,
      { role: "user", content: currentInput }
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
      consolidatedMessages[consolidatedMessages.length - 1].content += "\n" + currentInput;
    } else {
      consolidatedMessages.push({ role: "user", content: currentInput });
    }

    // Limit context for free models to avoid 400 errors (OpenRouter/Gemini context limits)
    // If the conversation is too long, we keep system prompt and last 5 messages
    // IMPORTANT: DeepSeek and some models fail with consecutive same-role messages.
    // OpenRouter's 400 error often comes from exceeding per-token limits or formatting issues.
    
    // Final consolidation: ensure no consecutive roles after slicing
    // Reduced history for free models to avoid 400 errors (context size vs safety overhead)
    // RALPH IMPROVEMENT: Increased history to last 7 messages for better continuity while maintaining safety.
    let finalMessages = consolidatedMessages.length > 10 
      ? [consolidatedMessages[0], ...consolidatedMessages.slice(-7)]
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

    // Final safety: ensure alternate user/assistant roles (many strict models require this)
    // Always starts with system, then should be user -> assistant -> user
    const alternatingMessages = [];
    if (filteredMessages[0].role === 'system') {
      alternatingMessages.push(filteredMessages[0]);
    } else {
      alternatingMessages.push({ role: 'system', content: effectiveSystemPrompt });
    }

    let expectedRole = 'user';
    for (let i = 0; i < filteredMessages.length; i++) {
      const msg = filteredMessages[i];
      if (msg.role === 'system') continue;
      
      if (msg.role === expectedRole) {
        alternatingMessages.push(msg);
        expectedRole = expectedRole === 'user' ? 'assistant' : 'user';
      } else {
        // Skip or handle out-of-order role if needed
        console.log(`Role mismatch in sequence: expected ${expectedRole}, got ${msg.role}. Skipping.`);
      }
    }
    
    // Ensure the last message is always 'user'
    if (alternatingMessages.length > 1 && alternatingMessages[alternatingMessages.length - 1].role !== 'user') {
      console.log("Last message was not user, appending current message to fix.");
      alternatingMessages.push({ role: 'user', content: currentInput });
    } else if (alternatingMessages.length === 1) {
      // Only system prompt was added, add the current message
      alternatingMessages.push({ role: 'user', content: currentInput });
    }

    finalMessages = alternatingMessages;

    // Log the payload size and model to diagnose 400 errors
    console.log(`Sending prosa to ${requestedModel || "default"} with ${finalMessages.length} messages.`);

    if (process.env.OPENROUTER_API_KEY) {
      const selectedModel = requestedModel || process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-lite-001";
      const fallbackModels = [
        "google/gemini-2.0-flash-lite-001",
        "google/gemini-2.0-flash-001",
        "deepseek/deepseek-chat"
      ];

      console.log(`Using OpenRouter (${selectedModel}) for Botchê...`);
      
      let success = false;
      let currentModel = selectedModel;
      let modelIndex = -1;

      // Special handling for direct DeepSeek if API key is provided
      if (process.env.DEEPSEEK_API_KEY && (currentModel.includes('deepseek') || currentModel === 'default')) {
        console.log("Attempting direct DeepSeek API call...");
        try {
          const dsResponse = await axios.post("https://api.deepseek.com/chat/completions", {
            model: "deepseek-chat",
            messages: finalMessages
          }, {
            headers: {
              "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY}`,
              "Content-Type": "application/json"
            },
            timeout: 20000
          });

          if (dsResponse.data && dsResponse.data.choices && dsResponse.data.choices[0]) {
            responseText = dsResponse.data.choices[0].message.content;
            success = true;
          }
        } catch (dsError) {
          console.error("Direct DeepSeek Error:", dsError.response?.data || dsError.message);
          console.log("Falling back to OpenRouter/Gemini...");
        }
      }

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
    
    // Only generate image if AI explicitly requested it (hasImageIndicator)
    // Don't force images just because mode is 'creator' - fixes bug where every message generated an image
    if (hasImageIndicator) {
      let imagePromptLine = "";
      
      const parts = responseText.split(/GERANDO IMAGEM:/i);
      imagePromptLine = parts[1].split('\n')[0].trim();

      // Only generate if prompt has meaningful content (more than 3 chars)
      if (imagePromptLine.length > 3) {
        imageUrl = await generateImage(imagePromptLine);
        
        const regex = new RegExp(`GERANDO IMAGEM:\\s*${imagePromptLine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
        responseText = responseText.replace(regex, `![Gaucho Art](${imageUrl})`);
      } else {
        // Remove invalid GERANDO IMAGEM marker if prompt is too short
        responseText = responseText.replace(/GERANDO IMAGEM:.*$/i, '').trim();
      }
    }

    // Save AI response
    await pool.query('INSERT INTO messages (chat_id, user_id, role, content, mode) VALUES ($1, $2, $3, $4, $5)', [chat_id, user_id, 'assistant', responseText, mode]);

    res.json({ response: responseText, imageUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao processar o chimarrão... digo, o chat.' });
  }
});

app.delete('/api/messages', async (req, res) => {
  const { chat_id } = req.query;
  const user_id = req.auth?.userId || req.query.user_id || 'guest';
  try {
    if (chat_id) {
      await pool.query('DELETE FROM messages WHERE chat_id = $1 AND user_id = $2', [chat_id, user_id]);
      await pool.query('DELETE FROM chats WHERE id = $1 AND user_id = $2', [chat_id, user_id]);
      res.json({ message: `History for chat ${chat_id} cleared` });
    } else {
      await pool.query('DELETE FROM messages WHERE user_id = $1', [user_id]);
      await pool.query('DELETE FROM chats WHERE user_id = $1', [user_id]);
      res.json({ message: 'All history cleared' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/pr-status', async (req, res) => {
  const { repo, pr } = req.query;
  
  // Robust Input Validation
  if (!repo || typeof repo !== 'string' || repo.trim() === '') {
    return res.status(400).json({ error: 'Valid repository path is mandatory (e.g., owner/repo).' });
  }
  if (!pr || isNaN(parseInt(pr))) {
    return res.status(400).json({ error: 'Valid PR number is mandatory.' });
  }

  const prCriticUrl = process.env.PR_CRITIC_URL || 'https://pr-critic-prod-production.up.railway.app';
  
  try {
    const response = await axios.get(`${prCriticUrl}/api/reviews?repo=${repo.trim()}`, {
      timeout: 10000 // 10s timeout
    });
    
    if (!Array.isArray(response.data)) {
        throw new Error('Unexpected response format from PR Critic');
    }

    const latestReview = response.data.find(r => r.pr == pr);
    
    if (latestReview) {
      return res.json({ 
        score: latestReview.score, 
        approved: latestReview.score >= 80,
        content: latestReview.content,
        timestamp: latestReview.timestamp
      });
    }
    res.status(404).json({ error: `Review for PR #${pr} not found in repository ${repo}.` });
  } catch (err) {
    const errorMsg = err.response ? `API Error: ${err.response.status}` : err.message;
    console.error("PR Critic Integration Error:", errorMsg);
    res.status(503).json({ 
        error: 'PR Critic service is currently unavailable.',
        details: process.env.NODE_ENV === 'development' ? errorMsg : undefined
    });
  }
});

// Catch-all to serve index.html for React Router
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
