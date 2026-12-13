import { CONTACT_LIMITS } from "@/data/contact";
import { contactFingerprint, sendContactEmail } from "@/features/contact/email";
import { createContactRateLimit } from "@/features/contact/rate-limit";
import { validateContactMessage } from "@/features/contact/validation";
import { requestIp } from "@/lib/request-ip";

export const runtime = "nodejs";
export const maxDuration = 30;

const allowRequest = createContactRateLimit();
// Enough for 5000 UTF-16 characters and metadata, even with non-ASCII text.
const MAX_BODY_BYTES = CONTACT_LIMITS.message * 4 + 4000;

function fail(code: string, status: number) {
  return Response.json({ error: code }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) throw new Error("too_large");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("invalid_input");
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("too_large");
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode()) as unknown;
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin || request.headers.get("sec-fetch-site") === "cross-site") {
    return fail("invalid_origin", 403);
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return fail("invalid_input", 415);

  let input: unknown;
  try { input = await readBody(request); }
  catch (error) {
    const tooLarge = error instanceof Error && error.message === "too_large";
    return fail(tooLarge ? "too_large" : "invalid_input", tooLarge ? 413 : 400);
  }

  const message = validateContactMessage(input);
  if (!message) return fail("invalid_input", 400);
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return fail("not_configured", 503);
  const ipKey = contactFingerprint(apiKey, requestIp(request.headers) ?? "unknown");
  if (!allowRequest(ipKey)) return fail("rate_limited", 429);

  try {
    const { data, error } = await sendContactEmail(message, apiKey);
    if (error || !data?.id) {
      console.error("Contact email rejected", error?.name ?? "missing_id");
      return fail("send_failed", 502);
    }
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Contact email request failed");
    return fail("send_failed", 502);
  }
}
