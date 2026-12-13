import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("resend", () => ({ Resend: class { emails = { send: mocks.send }; } }));

import { POST } from "@/app/api/contact/route";
import { CONTACT_EMAIL } from "@/data/contact";
import { createContactRateLimit } from "@/features/contact/rate-limit";
import { validateContactMessage } from "@/features/contact/validation";

const valid = { name: "Посетитель", email: "visitor@example.org", message: "Спасибо за интересные задания!", locale: "ru", website: "" };
let nextIp = 1;
function request(body: unknown = valid, headers: Record<string, string> = {}) {
  return new Request("https://infoquest-cahul.vercel.app/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://infoquest-cahul.vercel.app", "x-vercel-forwarded-for": `192.0.2.${nextIp++}`, ...headers },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("RESEND_API_KEY", "test-contact-key");
  vi.stubEnv("CONTACT_FROM", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.send.mockResolvedValue({ data: { id: "email-accepted" }, error: null });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("contact validation", () => {
  it("normalizes names and preserves multiline messages in both languages", () => {
    for (const locale of ["ro", "ru"]) expect(validateContactMessage({ ...valid, name: "  Ana   Maria  ", locale, message: "  Salut!\r\nAm o întrebare.  " }))
      .toEqual({ name: "Ana Maria", email: valid.email, message: "Salut!\nAm o întrebare.", locale });
  });
  it.each([null, [], {}, { ...valid, email: "invalid" }, { ...valid, email: "user@example.org\r\nBcc:x@example.org" },
    { ...valid, name: " " }, { ...valid, name: "x".repeat(81) }, { ...valid, website: "spam" },
    { ...valid, message: "short" }, { ...valid, message: "x".repeat(5001) }, { ...valid, message: "Hello world\0" }])("rejects malformed or abusive input %#", (body) => {
    expect(validateContactMessage(body)).toBeNull();
  });
});

describe("POST /api/contact", () => {
  it("sends only to the team mailbox with the visitor in Reply-To", async () => {
    const response = await POST(request({ ...valid, to: "attacker@example.org", from: "injected@example.org" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({
      from: "InfoQuest <onboarding@resend.dev>", to: [CONTACT_EMAIL], replyTo: valid.email,
      text: expect.stringContaining(valid.message), html: expect.stringContaining(valid.message),
    }), expect.objectContaining({ idempotencyKey: expect.stringMatching(/^contact\/[a-f0-9]{64}$/), signal: expect.any(AbortSignal) }));
  });

  it("escapes visitor HTML and never inserts visitor content into the subject", async () => {
    await POST(request({ ...valid, name: '<img src=x onerror="bad()">', message: '<script>alert("test")</script>' }));
    const [email] = mocks.send.mock.calls[0];
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<img");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.subject).not.toContain("<img");
    expect(email.text).toContain('<script>alert("test")</script>');
  });

  it("uses a stable opaque provider key for retries and a new key for a changed message", async () => {
    await POST(request()); await POST(request()); await POST(request({ ...valid, message: "Другое сообщение пользователя" }));
    const keys = mocks.send.mock.calls.map((call) => call[1].idempotencyKey);
    expect(keys[0]).toBe(keys[1]);
    expect(keys[2]).not.toBe(keys[0]);
    expect(keys[0]).not.toContain(valid.email);
  });

  it("rejects cross-site submissions without contacting the provider", async () => {
    expect((await POST(request(valid, { Origin: "https://other.example" }))).status).toBe(403);
    expect((await POST(request(valid, { "sec-fetch-site": "cross-site" }))).status).toBe(403);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("rejects invalid payloads, honeypot submissions, and incorrect content types", async () => {
    for (const body of [[], null, { ...valid, message: "short" }, { ...valid, website: "https://spam.example" }]) {
      expect((await POST(request(body))).status).toBe(400);
    }
    expect((await POST(request(valid, { "Content-Type": "text/plain" }))).status).toBe(415);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("limits actual streamed bytes even without Content-Length", async () => {
    const response = await POST(request({ ...valid, message: "x".repeat(30000) }));
    expect(response.status).toBe(413);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("fails honestly when credentials are missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await POST(request())).status).toBe(503);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("does not report success or expose provider details on rejection or a timeout", async () => {
    mocks.send.mockResolvedValueOnce({ data: null, error: { name: "validation_error", message: "private provider details" } });
    const rejected = await POST(request());
    expect(rejected.status).toBe(502);
    expect(await rejected.json()).toEqual({ error: "send_failed" });
    mocks.send.mockRejectedValueOnce(new Error("private network details"));
    expect((await POST(request())).status).toBe(502);
  });

  it("does not accept an empty provider response as delivery", async () => {
    mocks.send.mockResolvedValue({ data: null, error: null });
    expect((await POST(request())).status).toBe(502);
  });

  it("caps attempts from the same address", async () => {
    for (let i = 0; i < 5; i++) expect((await POST(request(valid, { "x-vercel-forwarded-for": "203.0.113.77" }))).status).toBe(200);
    const response = await POST(request(valid, { "x-vercel-forwarded-for": "203.0.113.77" }));
    expect(response.status).toBe(429);
    expect(mocks.send).toHaveBeenCalledTimes(5);
  });
});

describe("contact request budget", () => {
  it("allows a visitor again after the rate window expires", () => {
    const allow = createContactRateLimit();
    for (let i = 0; i < 5; i++) expect(allow("visitor", 1000)).toBe(true);
    expect(allow("visitor", 1001)).toBe(false);
    expect(allow("visitor", 3601001)).toBe(true);
  });
  it("caps aggregate requests even when the visitor key changes", () => {
    const allow = createContactRateLimit();
    for (let i = 0; i < 40; i++) expect(allow(`visitor-${i}`, 1000)).toBe(true);
    expect(allow("new-visitor", 1000)).toBe(false);
  });
});
