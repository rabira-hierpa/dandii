---
paths:
  - "web/src/**/*.{ts,tsx}"
---

# State Management & Hooks

- **Minimize `useState`:** Do NOT use `useState` for values that can be derived or stored in external state systems (URL search params, custom hooks, context, server state).
- **Derived State:** Calculate values during rendering rather than storing derived data in state or sync-effects.
- **Optimization:** Use `useMemo` for expensive computations and `useCallback` for callbacks passed down to memoized child components.
- **URL as State:** For filters, sorting, search queries, and pagination, use Next.js `useSearchParams` and `useRouter` to treat the URL as the source of truth.
- **Zustand owns state.** All non-trivial client state lives in a Zustand store (`features/<name>/stores/`, or `@/stores` when several features share it), not in component-local `useState`. A component may keep `useState` only for state that is genuinely local and disposable — an uncontrolled input's draft value, a hover flag, an open/closed toggle that nothing else reads. The moment a second component needs a value, it belongs in a store.
  - One store per domain (`map-store.ts`, `closure-form-store.ts`), not one global store.
  - Select narrowly (`useMapStore((s) => s.selectedRouteId)`) so a write to one slice doesn't re-render every consumer.
  - Server data is not state: fetch it in a Server Component or Server Action. Stores hold UI intent, not caches of the database.
