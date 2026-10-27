---
paths:
  - "web/src/**/*.tsx"
---

# Assets & Optimization

- **Images:** Use `next/image` exclusively. Every image must provide explicit `width`/`height` or `fill`, an informative `alt` tag, and appropriate `priority` for above-the-fold content.
- **Fonts & Scripts:** Load fonts using `next/font` and external scripts using `next/script` with proper loading strategies (`afterInteractive`, `lazyOnload`).
- **Dynamic Imports:** Use `next/dynamic` or `React.lazy` to code-split heavy client-side libraries or modals.
