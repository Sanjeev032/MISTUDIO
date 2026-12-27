// Usage tracking service for D1 database
// Salted short-lived hash of IP for per-user daily limit

const ipHashSecret = process.env.IP_HASH_SECRET || "default-secret-change-me";

export function hashIP(ip: string): string {
  // Simple salted hash - in production use crypto
  const crypto = await import("crypto");
  return crypto.createHash("sha256")
    .update(ip + ipHashSecret)
    .digest("hex")
    .slice(0, 16);
}

export function getSubject(ip: string, day: string): string {
  const hashedIP = hashIP(ip);
  return `${day}:${hashedIP}`;
}

export function getDailyLimitKey(): string {
  const today = new Date().toISOString().split("T")[0];
  return `daily:${today}`;
}