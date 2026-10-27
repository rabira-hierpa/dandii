---
paths:
  - "web/**/*.{ts,tsx}"
---

# Strict TypeScript Discipline

- **Strict Mode:** TypeScript strict mode must be enabled and non-negotiable.
- **Forbidden Types:** Absolute ban on `any`, `never`, and `unknown` types.
- **Type Precision:**
  - Define explicit interfaces or types for all component props, API parameters, and data structures.
  - Use Discriminated Unions for state objects with multiple mutually exclusive states.
  - Utilize generic constraints (`T extends Record<string, unknown>`) when writing reusable generics.
