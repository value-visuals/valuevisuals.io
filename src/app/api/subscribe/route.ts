import { NextRequest, NextResponse } from "next/server";
import { EMAIL_PATTERN, SUBSCRIPTION_INTERESTS } from "@/lib/subscription";

export const runtime = "nodejs";
const allowedInterests = new Set<string>(SUBSCRIPTION_INTERESTS.map(({ id }) => id));
const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);
const respond = (status: number, error?: string) => NextResponse.json(
  error ? { error } : { ok: true },
  { status, headers: { "Cache-Control": "no-store" } },
);

async function readSmallJson(req: NextRequest): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Missing body");
  let length = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 8192) { await reader.cancel(); throw new Error("Body too large"); }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    return JSON.parse(body);
  } finally { reader.releaseLock(); }
}

export async function POST(req: NextRequest) {
  const development = process.env.NODE_ENV === "development";
  const localTesting = process.env.LOCAL_TESTING?.trim().toLowerCase() === "true";
  // Never silently send development subscriptions to production.
  if (development && !localTesting) return respond(503, "Set LOCAL_TESTING=true to use the local API.");
  if (!development && localTesting) return respond(503, "Subscription service unavailable");

  const local = development && localTesting;
  const target = local ? "http://localhost:5015/api/subscribe" : "https://api.valuevisuals.io/api/subscribe";
  let site: URL;
  try {
    if (local) {
      // The local-only mode is limited to loopback browser and request hosts.
      site = new URL(req.headers.get("origin") || "");
      const requestURL = new URL(req.url);
      const host = req.headers.get("host");
      const requestHost = host ? new URL(`http://${host}`) : requestURL;
      if (site.protocol !== "http:" || !loopback.has(site.hostname) ||
          !loopback.has(requestURL.hostname) || !loopback.has(requestHost.hostname) ||
          site.port !== requestHost.port) return respond(403, "Local testing requires a localhost browser origin.");
    } else {
      site = new URL(process.env.SITE_ORIGIN || "https://valuevisuals.io");
    }
  } catch { return respond(403, local ? "Invalid local browser origin." : "Origin not allowed"); }
  if (req.headers.get("origin") !== site.origin) return respond(403, "Origin not allowed");
  if (req.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") return respond(415, "Expected JSON");

  let data: unknown;
  try { data = await readSmallJson(req); } catch { return respond(400, "Invalid request"); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return respond(400, "Invalid request");
  const { email, interests, turnstileToken } = data as Record<string, unknown>;
  const normalized = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!EMAIL_PATTERN.test(normalized) || normalized.length > 254 || normalized.includes("/") ||
      !Array.isArray(interests) || interests.length < 1 || interests.length > allowedInterests.size ||
      !interests.every(i => typeof i === "string" && allowedInterests.has(i)) ||
      new Set(interests).size !== interests.length) return respond(400, "Invalid subscription details");

  // The local flow exercises the real Express subscription endpoint without
  // contacting Cloudflare. Production always requires server-side Turnstile.
  if (!local) {
    const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (!secret || /^[123]x0+AA$/.test(secret)) return respond(503, "Subscription service unavailable");
    if (typeof turnstileToken !== "string" || !turnstileToken || turnstileToken.length > 2048) return respond(400, "Invalid subscription details");
    try {
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST", body: new URLSearchParams({ secret, response: turnstileToken }),
        cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
      });
      if (!verification.ok) return respond(503, "Verification unavailable");
      const result = await verification.json() as { success?: boolean; hostname?: string };
      if (!result.success || result.hostname !== site.hostname) return respond(400, "Security verification failed");
    } catch { return respond(503, "Verification unavailable"); }
  }

  try {
    const saved = await fetch(target, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalized, interests }),
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(local ? 30000 : 8000),
    });
    if (!saved.ok) {
      console.error("[subscribe] API HTTP status:", saved.status);
      const status = saved.status === 429 ? 429 : saved.status === 400 ? 400 : 502;
      return respond(status, local ? `Local API returned HTTP ${saved.status}. See the API terminal for details.` : "Subscription could not be saved");
    }
    // HTTP success from the real endpoint is the subscription acknowledgement.
    // No exact string comparison and no artificial success in local mode.
    return respond(200);
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    const code = cause && typeof cause === "object" && "code" in cause && typeof cause.code === "string" ? cause.code : undefined;
    const reason = error instanceof Error && error.name === "TimeoutError" ? "timed out" : code && /^[A-Z0-9_]+$/.test(code) ? code : "connection failed";
    console.error("[subscribe] API request failed:", reason);
    return respond(502, local ? `Local API request failed (${reason}): localhost:5015/api/subscribe.` : "Subscription service unavailable");
  }
}
