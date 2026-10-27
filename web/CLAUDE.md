@AGENTS.md

# Claude Code Rules: Next.js Enterprise Development Standards

The standards that used to live in this file are split by topic under
[`.claude/rules/`](../.claude/rules) at the repo root. Each rule file declares
the paths it applies to, so agents load only what is relevant to the files
they are touching.

| Rule file | Covers |
|---|---|
| `forms-and-validation.md` | react-hook-form + Zod, schema location, inferred form types |
| `state-management.md` | `useState` limits, derived state, URL as state, Zustand stores |
| `imports-and-file-organization.md` | `@/` imports, named exports, `import type`, one component per file, `@/types` |
| `feature-structure.md` | `features/<name>/` layout, one-way import boundaries, where types and stores live |
| `code-quality.md` | SonarQube zero-warnings, cognitive complexity, clean code |
| `typescript.md` | strict mode, banned `any`/`never`/`unknown`, discriminated unions |
| `server-and-client-components.md` | RSC by default, leaf client components, no client-side fetching |
| `server-actions.md` | Zod-validated actions, typed results, optimistic UI |
| `routing-and-metadata.md` | App Router file conventions, metadata, error boundaries |
| `assets-and-performance.md` | `next/image`, `next/font`, `next/script`, dynamic imports |
| `accessibility.md` | semantic HTML, keyboard access, ARIA, contrast |
| `security-secrets-and-config.md` | env vars, `NEXT_PUBLIC_`, no secrets/PII in logs |
| `security-auth.md` | `proxy.ts` is not the boundary, re-check on every mutation, owner scoping |
| `security-input-and-output.md` | Zod on all input, parameterized SQL, bounded queries, XSS, headers |
| `security-errors-and-dependencies.md` | generic errors, rate limiting, dependency hygiene |
