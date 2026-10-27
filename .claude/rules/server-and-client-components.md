---
paths:
  - "web/src/**/*.tsx"
---

# Server vs. Client Components

- **Server Components by Default:** Keep components as React Server Components (RSC) unless interactivity (event handlers, state, hooks) is strictly required.
- **Leaf-Node Client Components:** Push `"use client"` directives down to the smallest possible leaf components to keep the client bundle size minimal.
- **No Client Data Fetching:** Do not fetch data inside `useEffect` in Client Components. Fetch data on the server in Server Components or utilize Server Actions / React Query where dynamic client fetching is required.
