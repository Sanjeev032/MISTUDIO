// Cloudflare Turnstile verification service

export async function verifyTurnstile(
  token: string,
  secret: string,
  remoteIp?: string
): Promise<boolean> {
  const params = new URLSearchParams({
    secret,
    response: token,
  });

  if (remoteIp) {
    params.set("remoteip", remoteIp);
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    }
  );

  const data = await response.json();
  return data.success === true && data.action === "verify";
}

export function createTurnstileError(message: string, code: string) {
  return new Error(
    JSON.stringify({ message, code, type: "turnstile_error" })
  );
}