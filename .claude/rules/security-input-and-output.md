---
paths:
  - "web/src/**/*.{ts,tsx}"
  - "web/prisma/**/*.ts"
---

# Security: Input Validation, Data Integrity & Output Safety

Assume every request is hostile and every client value is untrusted. Fail closed.

## Input validation & data integrity

- **Validate everything with Zod.** Every Server Action and API route parses its payload (body, query, params) against a schema before use, and rejects unknown or oversized input.
- **Parameterize all DB access.** Use Prisma's query builder or `$queryRaw` **tagged-template parameters** (e.g. `= ANY(${ids})`). Never interpolate user input into a raw SQL string — that is SQL injection.
- **Bound every query.** Cap list sizes, string lengths, and pagination; no unbounded reads driven by client input.

## Output & injection safety

- **Trust React's escaping.** Never `dangerouslySetInnerHTML` with user-derived content.
- **No PII/secrets in URLs, query strings, logs, or analytics events.** GA custom events carry ids and terms only, never personal data.
- **Security headers.** Ensure CSP, `X-Content-Type-Options`, `Referrer-Policy`, and HSTS are set at the framework or proxy layer.
