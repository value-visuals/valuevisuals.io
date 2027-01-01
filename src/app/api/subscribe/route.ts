import { NextRequest, NextResponse } from "next/server";
import { EMAIL_PATTERN, SUBSCRIPTION_INTERESTS } from "@/lib/subscription";

export const runtime = "nodejs";
const allowedInterests = new Set<string>(SUBSCRIPTION_INTERESTS.map(({ id }) => id));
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
  const apiUrl = process.env.LOCAL_TESTING?.trim().toLowerCase() === "true" ? process.env.TEST_API_URL : process.env.PROD_API_URL;
  if (!apiUrl?.trim()) throw new Error("API URL is not configured");
  const target = `${apiUrl.trim().replace(/\/+$/, "")}/api/subscribe`;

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

  if (typeof turnstileToken !== "string" || !turnstileToken.trim() || turnstileToken.length > 2048) return respond(403, "Human verification required");

  try {
    const saved = await fetch(target, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalized, interests, turnstileToken }),
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(30000),
    });

    if (!saved.ok) {
      if (saved.status === 403) return respond(403, "Human verification failed");
      if (saved.status === 422) return respond(422, "Email domain could not be verified");
      if (saved.status === 503) return respond(503, "Form verification is temporarily unavailable");

      const status = saved.status === 429 ? 429 : saved.status === 400 ? 400 : 502;
      return respond(status, "Subscription could not be saved");
    }

    return respond(200);
  } catch {
    return respond(502, "Subscription service unavailable");
  }
}