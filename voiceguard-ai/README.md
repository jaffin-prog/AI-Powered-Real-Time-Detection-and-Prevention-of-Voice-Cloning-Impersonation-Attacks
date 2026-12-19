# VOICEGUARD AI – frontend prototype
React 18 · TypeScript 5.5.4 · Vite 5 · Tailwind 3 · Recharts · Framer Motion · React Router.

    npm install && cp .env.example .env
    npm run dev        # http://localhost:5173
    npm run build      # typecheck + production build

**Status:** no AI model is connected. Every detection/verification score in `VITE_APP_MODE=demo` is randomly generated and labelled SIMULATED. Only microphone level/waveform, file decoding and playback are real.

Backend contract (FastAPI, not included): `POST /api/audio/analyze`, `POST /api/detection/predict`, `POST /api/voice/verify`, `POST /api/voice/enroll`, `GET /api/incidents`, `GET /api/analytics`, `WS /ws/live-detection`. WebSocket messages must be JSON `{syntheticScore, genuineScore, modelVersion, risk?}` with scores in 0–1.
Demo data (profiles, incidents, history, notifications) is kept in localStorage as metadata only; see Settings → Privacy & data.
