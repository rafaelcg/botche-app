# Ralph Process - Botchê AI

## Current Session: Jan 25, 2026 - Sprint "Botchê 100%"

### Context Check
- Project: Gaucho AI (Botchê)
- Status: Production Ready (100/100)
- Recent Changes: Poeta Mode, Tradicionalista Mode, Regionalism Tracking, Dashboard Multi-column Layout.

### Current Objectives
1. **Improvement**: Add "Auto-Title" generation for new chats via API.
2. **Improvement**: Fix the "Copied" toast/indicator consistency.
3. **Improvement**: Optimize the Dashboard "Dica do Galpão" to be dynamic.

### Progress Logs
- **2026-01-25 04:05 UTC**: Analyzing codebase. Found that `generateSummary` is already in `server/index.js` but the title isn't always updated correctly for established chats.
- **2026-01-25 04:10 UTC**: Planning a "Prosa Preview" feature (hover on chat item to see last message).
- **2026-01-25 04:20 UTC**: Expanded Regionalism detection in Dashboard to 35+ terms and implemented dynamic, condition-based tips for the user. Unified card backgrounds in the dashboard for better contrast.

### Notes
- OpenRouter 400 errors are resolved by strict role-sequence and history pruning.
- Dashboard is the current focus of "Production Polish".
- **2026-01-25 08:35 UTC**: Upgraded Dashboard (Galpão de Controle) with a new "Gaudério Level" ranking system. This ranks users based on the density of regionalisms detected in their conversations, adding a gamified progression from "Visitante" to "Patrão do Galpão". Also expanded the detection dictionary to 45+ terms to capture the full breadth of the Gaucho lexicon.
