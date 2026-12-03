---
paths:
  - "web/src/**/*.{ts,tsx}"
  - "web/package.json"
---

# Security: Errors, Rate Limiting & Dependencies

Assume every request is hostile and every client value is untrusted. Fail closed.

- **Generic errors to the client.** Return typed, non-revealing error responses; never leak stack traces, DB errors, or internal paths.
- **Rate-limit sensitive endpoints.** Auth, fare proposals, and review actions must be throttled against abuse.
- **Patched, vetted dependencies.** Keep dependencies current; no known-vulnerable packages in the production path; review new deps for supply-chain risk.
