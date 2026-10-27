---
paths:
  - "web/src/actions/**/*.ts"
  - "web/src/app/api/**/*.ts"
  - "web/src/lib/**/*.ts"
  - "web/src/proxy.ts"
---

# Security: Authentication & Authorization

Assume every request is hostile and every client value is untrusted. Fail closed.

- **`proxy.ts` is an optimistic cookie gate, not the boundary.** It only checks for a session cookie. Never rely on it for real authorization.
- **Re-check on every mutation.** Every Server Action and API route validates the real session and permissions server-side (`requireRole` / `requirePermission`) before doing work. Deny by default; enforce least privilege.
- **Scope data to the owner.** Queries that touch user-owned data (submissions, saved routes, profile) must filter by the current user id — never trust a client-supplied id alone.
