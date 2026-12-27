# MISTUDIO - Speaking Practice Website

## Overview

**Cue Card** is a speaking practice web application that helps users improve their public speaking skills with AI-powered feedback. Users pick a duration, get a random topic, speak on it, and receive detailed analysis on tone, pace, filler words, structure, and more.

## Features

- **Duration selection**: Choose 1, 3, 5, or 10 minutes
- **Camera & microphone**: Browser-based recording with permission handling
- **Random topics**: 200+ reviewed topics across multiple categories
- **Topic card**: Hovers above the user's head while speaking
- **Timer**: Timestamp-based, accurate even in background tabs
- **AI feedback**: Comprehensive analysis using Gemini/Groq APIs
- **Report generation**: Downloadable report with transcript and scores
- **History**: Last 10 reports stored in browser IndexedDB
- **Failure handling**: Retry logic, never lose recordings on AI failure

## Technology Stack

- **Frontend**: React 19, TypeScript (strict), Vite
- **Animation**: Motion and GSAP (no CSS transitions/animations)
- **Face tracking**: MediaPipe Face Landmarker (device-side)
- **Audio**: MediaRecorder, Web Audio API, pitchy
- **Backend**: Cloudflare Workers with Hono
- **Database**: Cloudflare D1 (usage counts only)
- **Bot protection**: Cloudflare Turnstile
- **Validation**: Zod
- **Testing**: Vitest, Playwright

## Project Structure

```
mistudio/
├── .gitignore              # Environment and build exclusions
├── .env.example            # Example environment variables
├── .dev.vars.example       # Example dev variables
├── package.json            # Root dependencies (setup.mjs)
├── setup.mjs               # Project setup script
├── ARCHITECTURE.md         # System architecture documentation
├── REQUIREMENTS.md         # Project requirements
├── rule.md                 # Project coding rules
├── cue-card-app/           # Frontend React app
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.mjs     # Vite config with Cloudflare plugin
│   ├── src/
│   │   ├── client/         # Client-side code
│   │   │   ├── App.tsx     # Main app component
│   │   │   ├── features/   # Feature components
│   │   │   │   └── speaking/
│   │   │   │       ├── App.module.css
│   │   │   │       ├── TopicCard.module.css
│   │   │   │       ├── TopicCard.tsx
│   │   │   │       └── topics.json
│   │   │   ├── main.tsx    # Entry point
│   │   │   ├── lib/        # Utility libraries
│   │   │   │   ├── audio/
│   │   │   │   ├── face/
│   │   │   │   ├── motion/
│   │   │   │   ├── storage/
│   │   │   │   └── api/
│   │   │   └── workers/    # Web Worker code
│   │   └── tests/          # Test files
│   │       ├── App.test.tsx
│   │       ├── speaking-flow.spec.ts
│   │       └── e2e/
│   ├── vitest.config.ts    # Vitest config
│   └── playwright.config.ts # Playwright config
├── server/                 # Cloudflare Worker backend
│   ├── index.ts            # Entry point
│   ├── routes/
│   │   ├── topic.ts        # /api/topic endpoint
│   │   ├── analyze.ts      # /api/analyze endpoint
│   │   └── health.ts       # /api/health endpoint
│   ├── providers/
│   │   ├── gemini.ts       # Gemini adapter
│   │   └── groq.ts         # Groq adapter
│   ├── services/
│   │   ├── usage.ts        # D1 usage tracking
│   │   └── turnstile.ts    # Turnstile verification
│   └── middleware.ts       # Request validation & security
├── migrations/             # Database migrations
└── tests/                  # Root-level tests
```

## Getting Started

### Prerequisites

- Node.js 22+
- npm or pnpm

### Installation

```bash
# 1. Install dependencies (root)
npm install

# 2. Install frontend dependencies
cd cue-card-app && npm install

# 3. Set up environment variables
cp .env.example .env
cp .dev.vars.example .dev.vars
# Add your API keys to .dev.vars

# 4. Run development server
npm run dev
```

### Environment Variables

Create `.dev.vars` with:

```
GEMINI_API_KEY=your_gemini_key
GROQ_API_KEY=your_groq_key
TURNSTILE_SECRET_KEY=your_turnstile_secret
IP_HASH_SECRET=your_ip_hash_secret
```

### Available Scripts

In the `cue-card-app` directory:

- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run Vitest unit tests
- `npm run test:ui` - Run Vitest with UI
- `npm run test:e2e` - Run Playwright E2E tests
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript check

## Development Phases

Per `REQUIREMENTS.md`, the project builds in these phases:

1. **Phase 1**: Duration selector, consent, camera setup, topic reveal, timer
2. **Phase 2**: Recording, voice metrics, Gemini adapter, report screen
3. **Phase 3**: Fallbacks, limits, Turnstile, timeouts, security
4. **Phase 4**: Face-following card, history, polish, accessibility tests

## Deployment

Deploy to Cloudflare Workers:

```bash
npx wrangler publish
```

## License

ISC