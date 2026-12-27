import { Hono } from "hono";
import { z } from "zod";

// Topic schema for validation
const topicSchema = z.object({
  id: z.number(),
  text: z.string().min(1),
  category: z.string().optional(),
  difficulty: z.enum(["standard", "hard"]).optional(),
});

// Topics list (imported from topics.json)
const topics = [
  { id: 1, text: "How should India handle its relationship with China?", category: "India and its neighbours", difficulty: "standard" },
  // ... more topics would be loaded from topics.json
];

const app = new Hono();

// GET /api/topic - Returns a random topic
app.get("/api/topic", (c) => {
  // Filter out the excluded topic if provided
  const excludedIds = c.req.query("exclude")?.split(",") || [];
  const available = topics.filter((t) => !excludedIds.includes(String(t.id)));

  if (available.length === 0) {
    return c.json({ error: "No topics available" }, 500);
  }

  const random = available[Math.floor(Math.random() * available.length)];
  return c.json(random);
});

// POST /api/analyze - Accepts audio analysis
app.post("/api/analyze", async (c) => {
  const body = await c.req.parseBody();
  const audio = body.audio as Blob;
  const topicId = body.topicId as string;
  const duration = body.duration as string;
  const turnstileToken = body.turnstileToken as string;
  const metrics = body.metrics as string;
  const xTopicId = c.req.header("X-Topic-Id");
  const xDuration = c.req.header("X-Duration");
  const xTurnstileToken = c.req.header("X-Turnstile-Token");
  const xMetrics = c.req.header("X-Metrics");

  // Validation
  if (!audio) {
    return c.json({ error: "No audio provided" }, 400);
  }

  if (audio.size > 8_000_000) {
    return c.json({ error: "Audio too large (max 8MB)" }, 413);
  }

  // Check Turnstile (placeholder - actual verification on Worker)
  // In production, verify with Cloudflare Turnstile API

  // Placeholder response - in production would call Gemini/Groq APIs
  return c.json({
    mode: "full",
    topPriorities: [],
    areas: {
      tone: "",
      pace: "",
      pauses: "",
      fillers: "",
      words: "",
      structure: "",
      relevance: "",
    },
    strengths: [],
    transcript: [],
  });
});

// GET /api/health - Service status
app.get("/api/health", (c) => {
  return c.json({ status: "ok" });
});

export default app;