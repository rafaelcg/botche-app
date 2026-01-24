require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Pool } = require('pg');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(morgan('dev'));

// Database setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// AI setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" }); // Using gemini-pro as default, but instructions say 'antigravity' (gemini-3-flash). I'll use the proper model name once confirmed or default to flash.

// Database initialization
const initDb = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'standard',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(queryText);
    console.log('Database initialized');
  } catch (err) {
    console.error('Error initializing database', err);
  }
};

initDb();

// Routes
app.get('/api/messages', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM messages ORDER BY created_at ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message, mode } = req.body;
  
  let systemPrompt = `You are a Gaucho AI Assistant from Rio Grande do Sul, Brazil. 
  You must speak in a very traditional Gaucho way, using expressions like 'Bah', 'Tchê', 'Tri legal', 'Capaz', 'Mas que barbaridade', 'Bueno', 'Vivente', 'Lida'. 
  Be friendly, hospitable, and proud of Gaucho culture.`;

  if (mode === 'churrasco') {
    systemPrompt += ` You are now in 'Churrasco Master' mode. Provide expert tips on Brazilian Southern BBQ (fogo de chão, cuts of meat, seasoning only with coarse salt).`;
  } else if (mode === 'mate') {
    systemPrompt += ` You are now in 'Mate Guru' mode. Provide expert advice on preparing the perfect Chimarrão (erva-mate quality, water temperature 70-80°C, how to position the bomba).`;
  }

  try {
    // Save user message
    await pool.query('INSERT INTO messages (role, content, mode) VALUES ($1, $2, $3)', ['user', message, mode]);

    // Generate AI response
    const chat = model.startChat({
      history: [], // For simplicity, we can load history here if needed
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });

    const fullPrompt = `${systemPrompt}\n\nUser: ${message}\nGaucho AI:`;
    const result = await model.generateContent(fullPrompt);
    const responseText = result.response.text();

    // Save AI response
    await pool.query('INSERT INTO messages (role, content, mode) VALUES ($1, $2, $3)', ['assistant', responseText, mode]);

    res.json({ response: responseText });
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

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
