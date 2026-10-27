---
paths:
  - "web/src/**/*.{ts,tsx}"
---

# Imports & File Organization

- **No Relative Imports:** Never use relative paths like `../../components/Button`. Always use full path alias imports relative to the root/app directory (e.g., `@/components/ui/button`, `@/lib/utils`).
- **No Default Exports:** Always use **Named Exports** for components, utilities, and hooks (`export const MyComponent = ...`). Exception: Next.js special files (`page.tsx`, `layout.tsx`, `error.tsx`, `loading.tsx`, `route.ts`) where Next.js requires default export conventions.
- **Type Imports:** Always explicitly mark type imports as `import type { ... } from '@/...'`.
- **One component per file — no exceptions.** Never declare two components in the same file, however small the second one is. A "just a little helper card" is how 1,000-line files start, and it is unreachable from anywhere else. Every component gets its own folder:

  ```
  src/features/console/components/route-tabs/
    route-tabs.tsx        # the component, named export
    route-tabs.types.ts   # props + local types (only if non-trivial)
    index.ts              # re-export
  ```

  If a file's second component exists only to keep a `useEffect` local, that is a hook, not a component — extract it to `@/hooks`.

  **Exempt: `components/base/` and `components/application/`.** These are vendored Untitled UI primitives, replaced wholesale on upgrade — reshaping them guarantees a painful merge and buys nothing. Leave them as they are; the rule governs code we author (`features/`, `components/foundations/`, `components/map-kit/`, `app/`). See `feature-structure.md` for where things live.

- **Types live in a `types/` folder, one domain per file.** Types shared across features or consumed by `app/` and `lib/` go in `src/types/` (`map.ts`, `gtfs.ts`); types used by one feature go in `src/features/<name>/types/`. Only a component's own props stay beside it, in `<component>.types.ts`.
  - Types derived from a schema are never re-declared by hand — infer them (`z.infer`, Prisma's generated types) and re-export from the types folder.
  - No `types.ts` barrels scattered through `components/`.
