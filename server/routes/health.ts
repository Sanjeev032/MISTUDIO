import { Hono } from "hono";

const app = new Hono();

// GET /api/health - Service status
app.get("/", (c) => {
  return c.json({ status: "ok" });
});

export default app;