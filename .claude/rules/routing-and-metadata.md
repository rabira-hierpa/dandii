---
paths:
  - "web/src/app/**/*"
---

# Routing, Metadata, & Error Boundaries

- **App Directory Conventions:** Keep layouts, loading states, error boundaries, and pages cleanly separated (`layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`).
- **Metadata API:** Export static `metadata` objects or dynamic `generateMetadata()` functions in all page components for SEO and OpenGraph tags.
- **Error Boundaries:** Every `error.tsx` must be a Client Component (`"use client"`) and provide a clear recover/retry option.
