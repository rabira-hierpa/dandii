---
paths:
  - "web/**/*.{ts,tsx}"
  - "web/.env*"
---

# Security: Secrets & Configuration

Assume every request is hostile and every client value is untrusted. Fail closed.

- **No hardcoded secrets.** Read all credentials, keys, and tokens from `process.env`; never commit them. Keep `.env*` out of git; ship only `.env.example` with placeholder values.
- **Server-only by default.** Only browser-safe values get a `NEXT_PUBLIC_` prefix. Never `NEXT_PUBLIC_` a secret — auth secrets, `DATABASE_URL`, OAuth client secrets, and private keys stay server-side.
- **Never log or return secrets or PII.** Keep tokens, session data, and personal data out of logs, error messages, and client responses.
