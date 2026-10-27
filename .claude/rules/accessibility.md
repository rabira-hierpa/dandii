---
paths:
  - "web/src/**/*.tsx"
---

# Accessibility (a11y) & Semantic HTML

- **Semantic Tags:** Use proper HTML tags (`<main>`, `<nav>`, `<header>`, `<footer>`, `<article>`, `<section>`, `<button>`).
- **Interactive Elements:** Non-interactive tags (`div`, `span`) must never have `onClick` listeners unless wrapped in accessible button roles with proper keyboard event listeners (`onKeyDown`).
- **ARIA & Contrast:** Ensure all form inputs have associated `<label>` tags, icon-only buttons have `aria-label`, and color contrast meets WCAG AA standards.
