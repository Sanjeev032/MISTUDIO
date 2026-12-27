# System Architecture

## 1. Overview
One Cloudflare Worker serves both the React app and the API. Camera, face tracking and recording stay on the user's device. Only audio and small measurements go to the server.

```mermaid
flowchart LR
  subgraph B[Browser]
    UI[React app] --> CAM[Camera and MediaPipe]
    UI --> REC[Recorder]
    REC --> MET[Voice metrics worker]
    UI --> LS[(IndexedDB)]
    UI --> LW[Local Whisper and rules]
  end
  subgraph C[Cloudflare]
    W[Worker: Hono API and static files]
    D[(D1)]
    T[Turnstile]
  end
  UI -->|HTTPS| W
  W --> D
  W --> T
  W --> G[Gemini API]
  W --> Q[Groq API]
```

## 2. Where data is stored
| Data | Location | Kept for |
|---|---|---|
| Video frames | Browser memory only | Never saved or uploaded |
| Audio recording | Browser; sent to AI for analysis | Until the user leaves or deletes it |
| Audio at Gemini | Files API | Deleted right after analysis (the API also expires files) |
| Reports and history | Browser IndexedDB | Last 10, user can delete |
| Topics | JSON file in the Worker | Versioned in Git |
| Usage counters | Cloudflare D1 | 2 days |
| API keys | Cloudflare secrets | Until rotated |

There is no server-side user database because there are no accounts. History does not follow the user to another device.

## 3. Database (D1)
```sql
CREATE TABLE usage (
  day    TEXT NOT NULL,        -- UTC date
  subject TEXT NOT NULL,       -- HMAC(secret, day + IP), or 'site'
  count  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, subject)
);
```
Reserve a slot atomically before calling AI:
```sql
INSERT INTO usage (day, subject, count) VALUES (?1, ?2, 1)
ON CONFLICT (day, subject) DO UPDATE SET count = count + 1
WHERE count < ?3
RETURNING count;
```
No returned row means the limit is reached. Refund the slot if every provider fails. A daily Cron Trigger deletes old rows.

## 4. API contract
**GET /api/topic?exclude=id1,id2** returns `{ id, text }`.

**POST /api/analyze**
- Body: raw audio bytes
- Headers: `Content-Type`, `X-Topic-Id`, `X-Duration`, `X-Turnstile-Token`, `X-Metrics` (small base64url JSON summary)
- Response:
```json
{
  "mode": "full | basic",
  "topPriorities": [{ "title": "", "advice": "", "quote": "", "at": 0 }],
  "areas": { "tone": "", "pace": "", "pauses": "", "fillers": "", "words": "", "structure": "", "relevance": "" },
  "strengths": [""],
  "transcript": [{ "at": 0, "text": "" }]
}
```

| Error | Meaning | App does |
|---|---|---|
| 400 | Bad input | Explain |
| 403 | Turnstile failed | Get a new token, retry |
| 413 / 415 | Too large / wrong format | Explain, keep recording |
| 429 | Daily limit | Show measurements and download |
| 503 | All AI providers failed | Run local analysis |

## 5. Analysis sequence
```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Worker
  participant D as D1
  participant G as Gemini
  participant Q as Groq
  B->>W: audio and metrics
  W->>W: validate size, type, Turnstile
  W->>D: reserve usage slot
  W->>G: upload, analyse with Flash
  alt fails
    W->>G: Flash-Lite
  end
  alt Gemini unavailable
    W->>Q: transcribe, then analyse text
  end
  W->>W: validate report with Zod
  W->>G: delete file
  W-->>B: report
```

## 6. Code structure
```
src/
  client/
    features/  setup/ speaking/ report/ history/
    lib/       audio/ face/ motion/ storage/ api/
    workers/   metrics.worker.ts whisper.worker.ts
    styles/    tokens.css
  server/
    routes/    topic.ts analyze.ts health.ts
    providers/ gemini.ts groq.ts types.ts chain.ts
    services/  usage.ts turnstile.ts
    prompts/   analysis.ts
  shared/      schemas.ts
migrations/
tests/
```

## 7. Key design decisions
- **Speaking session as a state machine:** idle, consent, setup, ready, speaking, analysing, report, error. This prevents bugs such as two recorders running.
- **Provider adapters:** each takes audio and context and returns the same report, so providers can be swapped.
- **Circuit breaker:** after a key or quota error, skip that provider for a few minutes (held in memory, best effort).
- **Face loop:** run detection about 15 to 30 times a second; a spring smooths movement between results.
- **Low CPU use:** no base64 or multipart parsing on the server, to fit the free plan's 10 ms CPU limit. Test this early.

## 8. Security
- Secrets only on the server; separate development and production keys
- Strict CSP (self-host fonts and model files; allow Turnstile), HSTS, `Permissions-Policy` limiting camera and microphone to this site
- Same-origin API, origin check, size limit, schema validation
- AI output rendered as plain text

## 9. Reliability, monitoring and scale
- Timeouts per provider, scaled to recording length
- Log request ID, provider, status and duration only
- `preview` and `production` environments; deploy from `main` after tests pass; roll back to the previous Worker version
- The AI quota will run out long before Cloudflare's 100,000 requests a day. To grow: paid AI billing first, then Workers Paid, then queues for long analyses, then accounts and synced history.
