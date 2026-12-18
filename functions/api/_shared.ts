export interface Env {
  OPENROUTER_API_KEY: string;
  VP_STAGER_LIMITS: {
    get(key: string, type?: "text" | "json"): Promise<any>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  };
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}

export function apiReady(env: Env): boolean {
  return Boolean(env.OPENROUTER_API_KEY && env.VP_STAGER_LIMITS);
}

export async function consumeDailyLimit(
  env: Env,
  request: Request,
  action: "image" | "video",
  limit: number,
): Promise<boolean> {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const key = `usage:${action}:${day}:${ip}`;
  const current = Number((await env.VP_STAGER_LIMITS.get(key)) || "0");
  if (current >= limit) return false;
  await env.VP_STAGER_LIMITS.put(key, String(current + 1), { expirationTtl: 60 * 60 * 48 });
  return true;
}

export function openRouterHeaders(env: Env): HeadersInit {
  return {
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://vp-stager.pages.dev",
    "X-Title": "VP Stager",
  };
}

export function validateImageDataUrl(value: unknown): value is string {
  return typeof value === "string" &&
    value.length <= 10 * 1024 * 1024 &&
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
}
