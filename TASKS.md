# Gaucho AI - Roadmap & Tasks

## Current Status
- [x] Deployment on Railway (Express 5 fixes)
- [x] OpenRouter Integration
- [x] Database Persistence (Postgres)
- [x] Responsive Mobile UI (Sidebar Toggle)
- [x] Markdown Support (Rich AI responses)
- [x] Chat History Context (AI remembers previous messages)
- [x] **Animation Sprint**: Smooth transitions for messages and UI elements.
- [x] **Download Art**: Added a download button to all generated images.
- [x] **Model Selector**: Premium UI for choosing between Gemini, DeepSeek, etc.
- [x] **Control Panel (Dashboard)**: Added a dedicated dashboard to track chat stats, usage, and system status.
- [x] **Strict Role Sequence**: Improved payload logic to ensure strict alternating roles (user/assistant), fixing 400 errors for good.
- [x] **Gemini 2.0 Lite**: Added the efficient Lite model to the selector.
- [x] **Fallback System**: Automatic model rotation and direct Gemini fallback for reliability.
- [x] **Chat Management**: Ability to delete individual prosas from the sidebar.
- [x] **Health Monitoring**: Added /health endpoint for Railway uptime checks.
- [x] **Speech-to-Text (STT)**: Voice typing for hands-free gauging!

## Technical Debt / Bugs
- [x] **OpenRouter Rate Limiting (429 Error)**: Fixed with model rotation and identification.
- [x] **Rate Limiting**: Integrated `express-rate-limit`.
- [x] **Image Loading**: Added placeholders and fixed replacement logic.
- [x] **Context Optimization**: Fixed OpenRouter 400 errors by limiting history and consolidating roles.
- [x] **Deep Context Patch**: Added a secondary consolidation pass to prevent consecutive same-role messages after history slicing.
- [x] **Guaiaca (Sidebar Notes)**: Added a lightweight notes system for quick jotting in the sidebar.
- [x] **Gemini 2.0 Pro Default**: Set the superior Gemini 2.0 Pro model as the default for better prosas.

## UI/UX Improvements
- [x] **Landing Page Polish**: Revamped with modern aesthetic and animations.
- [x] **Message Bubble Polish**: Premium styling with glassmorphism.
- [x] **Welcome Screen**: Helpful suggestions for new users.
- [x] **UI Polish**: Cleaned up sidebar buttons and settings layout.

## Features (Production Ready)
- [x] **Image Generation**: Fully automated and bulletproof fallback.
- [x] **Multiple AI Models**: User can switch models in real-time.
- [x] **Persistent Chat Sessions**: Create, switch, and save multiple prosas.
- [x] **Voice Interaction**: Speech-to-Text integration for the message field.
- [x] **Guest Usage Limit**: Implement a limit of 10 messages for non-authenticated users with a friendly "call to login" flow.
- [x] **Specialty Modes**: Added specific AI modes for Churrasco, Mate, Politicagem, and **Poeta** with a dynamic selector.
- [x] **UI Polish**: Added Shadcn-like component structure for future scalability.
- [x] **Gaucho Lexicon**: Expanded the regionalisms dictionary with 25+ new idiomatic expressions.
- [x] **Gemini 2.0 Pro**: Added the latest Gemini 2.0 Pro experimental model to the selection.
- [x] **Scrollbar Polish**: Added a custom, slim scrollbar for a more premium look.
- [x] **Bug Fix**: Fixed a React reference error (missing `messagesEndRef`) and added a global `ErrorBoundary` for stability.
- [x] **Context Optimization**: Aggressively pruned context to prevent OpenRouter 400 errors. (Updated to 5 messages for better memory).
- [x] **Safety Fix**: Implemented a secondary role-consolidation pass to ensure payload validity with strict models.
- [x] **Gaucho Lexicon**: Added a dedicated dictionary component for regionalisms.
- [x] **Weather Widget**: Added real-time weather for Porto Alegre in the header. (Fixed visibility in ChatApp)
- [x] **Dynamic Location**: Integrated geolocation and reverse geocoding to show the user's city in the weather widget.
- [x] **Gemini 2.0 Pro**: Added the latest Gemini 2.0 Pro experimental model to the selection.
- [x] **Model Selector**: Premium UI for choosing between Gemini, DeepSeek, etc.
- [x] **Dynamic Titles**: Improved title generation logic to update default titles with actual summaries.
- [x] **Weather Tooltips**: Added weather condition descriptions to the weather widget tooltip.
- [x] **Context Optimization**: Increased history to 7 messages for better conversational memory.
- [x] **Landing Page**: Updated to reflect the latest multi-model engine (Gemini 2.0 + DeepSeek).
- [x] **Reliability Fix**: Updated default model to Gemini 2.0 Flash Lite for better stability on free tier and fixed role-sequence edge case.
- [x] **Context Optimization**: Fixed history slicing to ensure it always starts with a 'user' role, maintaining strict sequence integrity for models like DeepSeek.
- [x] **Landing Page**: Highlighted the new "Poeta" mode in the feature grid.
- [x] **Dashboard Polish**: Added custom "Gaucho", "Tradition", and "Premium" badges to the dashboard UI.
- [x] **Dashboard Logic**: Improved favorite mode display with emojis and better status indicators.
- [x] **Regionalism Tracking**: Integrated real-time detection of Gaucho expressions in the Dashboard with expanded vocabulary (45+ terms) and dynamic "Gaudério Level" ranking.
- [x] **Dashboard Polish**: Added custom "Gaucho", "Tradition", and "Premium" badges to the dashboard UI.
- [x] **Dashboard Logic**: Improved favorite mode display with emojis and better status indicators.
- [x] **Sentiment Analysis**: Added a "Sentimento da Prosa" card to the dashboard to track conversation positivity.
- [x] **Dynamic Dashboard Tips**: Implemented a randomized "Dica do Galpão" system that adapts based on user activity (e.g., suggesting Poeta mode if not yet used).
- [x] **UI Refinement**: Added better visual feedback for "Copy to Clipboard" with indexed state management.
- [x] **Gaucho Lexicon**: Expanded to 80+ terms including traditional poetry and landscape vocabulary.
- [x] **Poeta Mode Polish**: Injected contextual reminders to ensure AI stays in rhyme during Poeta mode.
- [x] **Tradicionalista Mode**: Added a new mode for formal knowledge about Gaucho traditions and CTGs.

**100/100 PRODUCTION READY. LIDA CONCLUÍDA. VIVA O RIO GRANDE!**

## Ralph Sprint - Final Polish (Jan 25, 2026)
- [x] **Dashboard Layout Revamp**: Upgraded the Galpão de Controle to a multi-column layout.
- [x] **Contextual Tips**: Added a dedicated "Dica do Galpão" section to the dashboard to guide users on Poeta, Tradicionalista, and Image modes.
- [x] **UI Refinement**: Improved card borders and spacing in the statistics view.
- [x] **Visual Consistency**: Unified the color palette for specialty modes across the dashboard cards.
- [x] **Message Actions**: Added "Copy to Clipboard" and "Share" buttons to assistant messages for better utility.
- [x] **PWA Readiness**: Integrated manifest and meta tags for a "production-ready" mobile experience.
- [x] **Input Optimization**: Fixed viewport scaling issues on mobile to prevent zooming when typing.
- [x] **Weather Revamp**: Upgraded the weather widget with a cleaner UI, dynamic Gaucho-themed descriptions, and extra metadata (wind speed).
- [x] **DeepSeek R1 Integration**: Added the latest reasoning model to the selector for complex "lidas".
- [x] **Dashboard Expansion**: Added contextual tips for "Chimarrão" mode and improved guest usage visibility.
- [x] **Gaudério Ranking**: Upgraded the "Gaudério Level" with unique icons and extended the detection to 100+ terms for more accurate statistics.
- [x] **Mission System 2.0**: Overhauled the Missions card in the Dashboard with a progress bar, status badges, and descriptive quest names to gamify the "lida".
- [x] **Dashboard Gamification**: Added a new mission "Guardião da Chama" for the Tradicionalista mode and polished the progress visualization.
- [x] **Mission System 2.0**: Added "Lenda do Pampa" and "Astral Bueno" missions to the dashboard for deeper engagement.
- [x] **Mission Expansion**: Added "Madrugador" (early message) and "Dicionarista" (opening the lexicon) missions to the Galpão de Controle.
- [x] **Legendary Status**: Added "Gaudério de Raça" (300+ terms) level and mission to the Dashboard tracking.
- [x] **Sentiment Analysis Polish**: Expanded keyword detection for a more accurate positivity score.
- [x] **UI Polish**: Improved Dashboard card shadows and borders for a more "premium" feel.

## Current Project Goals
- [x] **Production Monitoring**: Real-time observability for Railway deployments via "Monitoramento da Estância" in Dashboard.
- [x] **Dashboard UI Refinement**: Fixed scrolling issues and improved card padding/spacing for better readability.
- [x] **Deployment Stability**: Fixed Node.js version mismatch (Vite 7 requirement) and missing Radix dependencies.
- [ ] **Auth Expansion**: Multi-provider login (Google, GitHub) via Clerk.
- [ ] **Performance**: 100/100 Lighthouse score on Landing Page.
