# Gaucho AI Server

## Environment Variables Required
- `OPENROUTER_API_KEY`: (Recommended) OpenRouter API key for flexibility.
- `OPENROUTER_MODEL`: (Optional) Model string (defaults to `google/gemini-2.0-flash-exp:free`).
- `GEMINI_API_KEY`: (Alternative) Direct Google Gemini API key.
- `DATABASE_URL`: PostgreSQL connection string (Railway provides this).
- `PORT`: Port to run the server (Railway sets this automatically).
- `NODE_ENV`: Set to 'production'.

## Local Setup
1. Create a `.env` file in this directory based on `.env.example`.
2. Run `npm install`.
3. Run `npm start`.
