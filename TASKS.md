# Gaucho AI - Roadmap & Tasks

## Current Status
- [x] Deployment on Railway (Express 5 fixes)
- [x] OpenRouter Integration
- [x] Database Persistence (Postgres)
- [x] Responsive Mobile UI (Sidebar Toggle)

## Technical Debt / Bugs
- [ ] **OpenRouter Rate Limiting (429 Error)**: Currently hitting 429s on the free model. Need to monitor or upgrade.
- [ ] **Error Handling**: Improve error messaging on the frontend when the AI fails.
- [x] **Rate Limiting**: Added `express-rate-limit` to prevent abuse.

## UI/UX Improvements
- [ ] **Landing Page Polish**: Make the hero section more punchy.
- [ ] **Animations**: Add smooth transitions between modes.
- [ ] **Message Bubble Polish**: Better styling for code blocks or long lists.
- [ ] **Markdown Support**: Render AI responses as Markdown (currently plain text).

## Features (Production Ready)
- [ ] **User Context**: Load previous chat history from the DB on startup.
- [ ] **Image Generation**: "Gaucho Creator" mode to generate southern-themed images.
- [ ] **Multiple AI Models**: Allow user to choose the model in settings.
