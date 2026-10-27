---
paths:
  - "web/src/actions/**/*.ts"
  - "web/src/**/*.tsx"
---

# Server Actions & Mutations

- **Input Validation:** All Server Actions must validate incoming payload using Zod schemas before processing.
- **Error Handling:** Return typed response objects from Server Actions (e.g., `{ success: true, data }` or `{ success: false, error: string }`). Never throw unhandled exceptions to the client.
- **Optimistic UI:** Utilize React's `useOptimistic` and `useActionState` hooks for responsive user updates during mutations.

See also `security-auth.md` (re-check permissions on every mutation) and `security-input-and-output.md`.
