---
paths:
  - "web/src/**/*.{ts,tsx}"
---

# Forms & Validation

- **Form Architecture:** Always use `react-hook-form` integrated with `@hookform/resolvers/zod` and `zod` schemas.
- **Schema Location:** Define Zod schemas alongside components in a `[component].schema.ts` file or dedicated `schemas/` directory.
- **Form State:** Infer TypeScript types directly from Zod schemas using `z.infer<typeof schema>`. Never duplicate type declarations for forms.
