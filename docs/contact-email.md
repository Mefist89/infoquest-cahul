# Contact email

The RU and RO footer opens a contact form. Messages go to
`jeniabortnic@gmail.com` via the Resend integration connected to the
`infoquest-cahul` Vercel project. The recipient is fixed in `src/data/contact.ts`;
request payloads cannot change it. No sign-in is required.

## Sending configuration

- `RESEND_API_KEY` is server-only and provisioned by the Vercel integration.
- Default sender: `InfoQuest <onboarding@resend.dev>`. Resend permits this service
  sender to deliver only to the connected account's own email. Delivery to the
  configured Gmail mailbox was verified during setup.
- `Reply-To` is the visitor's validated email, so the team can reply from Gmail.
- Access to DNS for `infoquest.md` is not required for this configuration. The
  domain created by the integration is unverified and is not used for sending.
- To use a branded sender later, verify a domain in Resend, then set the
  server-only `CONTACT_FROM` variable, for example `InfoQuest <contact@example.org>`.
  Never use the visitor's address as `From`.
- The free provider plan is used. Changing the recipient requires checking the
  connected Resend account or first verifying a sending domain.

Local development requires `RESEND_API_KEY` in the ignored `.env.local` file.
Production and Preview get it from the integration when a new deployment is built.

## Delivery and abuse controls

`POST /api/contact` checks origin, JSON content type, streamed body size, field
limits, and a honeypot. It sends escaped HTML plus plain text, with a 12-second
provider timeout. A deterministic HMAC idempotency key prevents duplicate emails
for the same normalized content within the provider's 24-hour idempotency window.
No message content or API secrets are logged. Messages are not stored in the game
database; Resend and the team's Gmail mailbox process the correspondence.

An in-memory limit allows five attempts per visitor fingerprint per hour and
40 total attempts per hour per server instance. This is a bounded, best-effort
limit, not a distributed quota across Vercel instances. Provider quotas remain
the final limit. The direct email link remains visible when sending fails.

Run `npx vitest run tests/unit/contact.test.ts` for validation, fixed-recipient,
escaping, retry, error and rate-limit tests. Use the real team mailbox for a
delivery check or Resend's documented test addresses; never use fake Gmail addresses.
