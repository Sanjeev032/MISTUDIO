// Middleware for request validation and security headers

import { type MiddlewareHandler } from "hono";
import { z } from "zod";

export function validateBody(schema: z.ZodObject) {
  return async (c: any, next: MiddlewareHandler) => {
    try {
      const body = await c.req.json();
      const result = schema.safeParse(body);
      if (!result.success) {
        return c.json(
          { error: "Invalid request body", details: result.error.format() },
          400
        );
      }
      c.set("validatedBody", result.data);
      await next();
    } catch (err) {
      return c.json({ error: "Failed to parse body" }, 400);
    }
  };
}

export function checkTurnstile() {
  return async (c: any, next: MiddlewareHandler) => {
    const turnstileResponse = c.req.query("cf-turnstile-response");
    const secret = c.env.TURNSTILE_SECRET_KEY;

    if (!turnstileResponse || !secret) {
      return c.json(
        { error: "Turnstile verification required" },
        403
      );
    }

    // Verify with Cloudflare Turnstile
    const verification = await fetch(
      `https://challenges.cloudflare.com/v1/actions/turnstile`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret,
          response: turnstileResponse,
        }),
      }
    );

    const data = await verification.json();
    if (!data.success) {
      return c.json(
        { error: "Bot protection failed", code: data.codes },
        403
      );
    }

    await next();
  };
}

export function securityHeaders() {
  return async (c: any, next: MiddlewareHandler) => {
    await next();

    c.res.headers.set("X-Content-Type-Options", "nosniff");
    c.res.headers.set("X-Frame-Options", "DENY");
    c.res.headers.set("Content-Security-Policy");
    c.res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    c.res.headers.set("Permissions-Policy", "camera=(), microphone=()");
  };
}