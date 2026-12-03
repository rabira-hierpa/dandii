---
paths:
  - "web/**/*.{ts,tsx}"
---

# Code Quality & SonarQube Compliance

- **Zero Warnings Policy:** All code must pass SonarQube analysis without code smells, security hotspots, or bugs.
- **Cognitive Complexity:** Keep function cognitive complexity low (≤ 15). Break down large functions into smaller, single-responsibility helper functions.
- **Clean Code:**
  - No commented-out code or unused variables/imports.
  - No duplicated code blocks or hardcoded secrets/magic numbers.
  - Always handle promise rejections and clean up event listeners/subscriptions in hooks.
