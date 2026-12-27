// Server entry point for Cloudflare Worker
import { Hono } from "hono";

import topicRoutes from "./routes/topic";
import healthRoutes from "./routes/health";
import { analyzeWithGemini } from "./providers/gemini";

// Create app
const app = new Hono();

// Routes - health check first
app.get("/api/health", (c) => {
  return c.json({ status: "ok" });
});

// Register API routes
app.route("/api", topicRoutes);

// Not found handler
app.notFound((c) => {
  return c.json({ error: "Not found" }, 404);
});

// Export the app handler for Cloudflare Workers
export default app;