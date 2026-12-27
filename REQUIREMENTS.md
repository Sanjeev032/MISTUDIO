# Project Requirements: Speaking Practice Website
Working name: **Cue Card** (change if you like)

## 1. Goal
A user picks a duration, gets a random topic that hovers above their head on camera, speaks on it, and receives clear feedback on what to improve. Built to run on free tiers.

## 2. User flow
1. Home: choose 1, 3, 5 or 10 minutes.
2. Consent: explain what is recorded and where it is sent. Then ask for camera and microphone.
3. Setup check: camera preview, mic level meter, topic language (English first).
4. Topic reveal, with one "Change topic" option, then a 5-second "get ready" count.
5. Speaking: topic above the head, timer visible, large countdown in the last 30 seconds.
6. Analysis: progress shown in plain words.
7. Report, with "Practise again" and "Download recording".

## 3. Functional requirements
| ID | Requirement | Done when |
|---|---|---|
| F1 | Duration selection | Exactly 1, 3, 5, 10 minutes; one must be chosen |
| F2 | Camera and mic | Denied or missing device shows how to fix it |
| F3 | Random topic | From a reviewed list of 300+ topics; Wikipedia API optional; no immediate repeats |
| F4 | Hovering topic | Follows the face smoothly, stays on screen, moves to top centre if no face is found |
| F5 | Timer | Based on timestamps, so it stays accurate in slow or background tabs |
| F6 | Countdown | Starts at 0:30, visible without sound, no beep that enters the recording |
| F7 | Controls | Stop early, restart, cancel (with in-page confirmation) |
| F8 | Recording | Audio only, mono, about 32 kbps; kept in the browser until upload |
| F9 | Voice measurements | Pitch variation, volume, pauses over 2 s, speaking time, words per minute (needs transcript) |
| F10 | AI feedback | See section 4 |
| F11 | Failure handling | A recording is never lost because an AI call failed; retry is offered |
| F12 | History | Last 10 reports (text and scores only) in the browser; user can delete them |

## 4. Feedback report
- Three most important things to improve, first
- Tone and energy, pace, pauses, filler words
- Word choice, with a better alternative for each example
- Structure (opening, points, ending) and staying on topic
- Strengths, with examples
- Transcript with timestamps

Feedback must be specific, quote the speaker, and be encouraging without flattery. It must not judge accent, appearance, gender or age. If the recording is silent or too short, say so and give no scores.

### Fallback order
| Step | Method | Label shown to user |
|---|---|---|
| 1 | Gemini Flash (audio) | Full analysis |
| 2 | Gemini Flash-Lite (audio) | Full analysis |
| 3 | Groq Whisper + Groq language model + browser measurements | Basic voice analysis |
| 4 | Whisper in the browser (Transformers.js) + written rules | Basic voice analysis |
| 5 | Browser measurements only | Measurements only |

Move down on an invalid or expired key, rate limit, timeout or server error. Do not rotate keys or accounts to get around limits.

## 5. Design direction
**Idea:** a speaker's cue card. The hovering topic is the one memorable element; everything else stays quiet.

| Token | Value | Use |
|---|---|---|
| Mist | #EEF1F4 | Page background |
| Ink | #14213D | Text |
| Cobalt | #2446D8 | Main actions |
| Cue yellow | #FFD43B | Topic card only |
| Signal red | #C81E37 | Recording and countdown only |

- **Type:** Bricolage Grotesque for headings and timer; Atkinson Hyperlegible for body text. Tabular numbers for the timer.
- **Topic card:** ruled index card, slight tilt, small settling motion when it appears.
- **Home:** left-aligned. The four durations are a single large time dial or segmented strip, not four identical feature cards.
- **Speaking screen:** video fills the screen; only the topic, timer and Stop button on top.
- **Report:** reads like a coach's marked-up notes, with a timeline showing pauses and moments to fix.

### Modern frontend and motion
Modern means fluid layouts, large confident type, a clear hierarchy, responsive touch-friendly controls and smooth, purposeful movement.

**All animations and transitions use JavaScript libraries. No CSS `transition`, `animation` or `@keyframes`.**

- **Motion** (`motion/react`): screen changes, buttons, dialogs, layout shifts and the card following the face.
- **GSAP** (`@gsap/react`): timed sequences such as the topic reveal, countdown and report timeline.
- One element is animated by only one of the two libraries.

| Moment | Animation |
|---|---|
| Choosing duration | Dial or selector glides to the choice with a spring |
| Home to camera | Selected time moves into the timer position |
| Topic reveal | Cue card flips in and settles above the head |
| Following the face | Spring smoothing without jitter |
| Get ready | 5 to 1 count with one clear beat per number |
| Last 30 seconds | Timer grows and turns red; a ring drains |
| Analysis | Progress reflects real steps, never a fake percentage |
| Report | Top three fixes appear in order; pause markers draw on the timeline |

Motion rules: most interface transitions take 150 to 400 ms; never block input; aim for 60 fps using transform and opacity; respect reduced-motion settings in both libraries; clean up animations when a screen closes.

**Avoid:** purple gradients, glassmorphism, grids of identical rounded cards, emoji as icons, stock illustrations, fade-in on every section, invented testimonials or statistics, vague slogans.

## 6. Technology
| Layer | Choice | Why |
|---|---|---|
| Frontend | React, TypeScript (strict), Vite | Fast, simple, no server rendering needed |
| Styling | CSS Modules with design tokens | Keeps the design custom |
| Animation | Motion and GSAP | All animations and transitions |
| Face tracking | MediaPipe Face Landmarker | Runs on the device |
| Audio | MediaRecorder, Web Audio API, pitchy | Free, in the browser |
| Heavy work | Web Workers | Keeps video smooth |
| Backend | Hono on Cloudflare Workers | Small, fast, free tier; serves the site too |
| Database | Cloudflare D1 | Daily usage counts only |
| Bot protection | Cloudflare Turnstile | Protects the AI quota |
| Validation | Zod | Checks requests and AI responses |
| Testing | Vitest, Playwright | Unit and browser tests |
| CI | GitHub Actions | Tests and secret scan on each push |

## 7. Backend
| Endpoint | Purpose |
|---|---|
| GET /api/topic | Returns a random topic |
| POST /api/analyze | Accepts audio, duration and topic ID; returns a report |
| GET /api/health | Service status, no secrets |

- One adapter per AI provider, all returning the same report format.
- Model names set in configuration, not scattered in code.
- Verify Turnstile, file type, size (max 8 MB) and duration before any AI call.
- Receive audio as a raw binary body, buffer it once, upload it to the Gemini Files API (reused by both Gemini models) and delete it after analysis.
- Timeouts on every external call; at most one retry per provider.
- Limit: 3 analyses per user per day, using a salted, short-lived hash of the IP, plus a site-wide cap.
- Treat speech and transcripts as data, never as instructions to the AI.
- Do not store audio or transcripts on the server.

## 8. Quality requirements
- Works on current Chrome, Edge, Firefox and Safari, desktop and mobile. Test recording formats on each.
- WCAG 2.2 AA: keyboard use, visible focus, contrast, reduced motion, screen reader announcements for the timer at key moments.
- First load under 2.5 s on 4G; face and speech models load only when needed.
- HTTPS, strict Content Security Policy, same-origin API only.
- Privacy notice: recordings go to third-party AI services, and free-tier data may be used to improve their products. Users must be 18 or older.

## 9. Build phases
1. Duration, camera, timer, countdown, topic list
2. Recording, measurements, Gemini report
3. Fallbacks, limits, Turnstile
4. Face-following card, history, polish, accessibility tests

## 10. Not in version 1
Accounts, video upload or analysis, leaderboards, payments, social sharing.
