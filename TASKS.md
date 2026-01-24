# Gaucho AI - Roadmap & Tasks

## Current Status
- [x] Deployment on Railway (Express 5 fixes)
- [x] OpenRouter Integration
- [x] Database Persistence (Postgres)
- [x] Responsive Mobile UI (Sidebar Toggle)
- [x] Markdown Support (Rich AI responses)
- [x] Chat History Context (AI remembers previous messages)

## Technical Debt / Bugs
- [x] **OpenRouter Rate Limiting (429 Error)**: Switched to `gemini-2.0-flash-lite-preview-02-05:free` which is more stable.
- [x] **Rate Limiting**: Added `express-rate-limit` to prevent abuse.

## UI/UX Improvements
- [x] **Landing Page Polish**: Make the hero section more punchy. (Improved layout, added badges and secondary CTA)
- [ ] **Animations**: Add smooth transitions between modes.
- [x] **Message Bubble Polish**: Better styling for code blocks or long lists.

## Features (Production Ready)
- [x] **Image Generation**: "Gaucho Creator" mode to generate southern-themed images.
- [x] **Multiple AI Models**: Allow user to choose the model in settings. (Implemented Gemini Flash/Lite, DeepSeek, and Mistral)
- [ ] **Persistent User Sessions**: Proper user login/accounts.
