---
paths:
  - "web/src/**/*.{ts,tsx}"
---

# Feature-based structure

Code is organised by feature, not by technical type. Adapted from the `feature-arch` skill (Feature-Sliced Design style).

```
src/
  app/                    # routing only: pages, layouts, route handlers. Composes features.
  features/<name>/        # one folder per product feature (map, console, ...)
    components/<name>/    # one component per folder: <name>.tsx, <name>.types.ts, index.ts, <name>.test.tsx
    hooks/                # feature hooks (use-*.ts)
    stores/               # Zustand stores owned by the feature (*-store.ts)
    lib/                  # pure feature logic (no React), unit-tested
    schemas/              # Zod form schemas used by the feature's react-hook-form forms
    types/                # types used only inside the feature
  components/             # shared UI used by 2+ features: foundations/, base/, application/, map-kit/, route-chip/
  hooks/ stores/ lib/ utils/ types/   # shared, feature-agnostic code
```

## Boundaries

- **Imports flow one way:** `app` → `features` → shared (`components`, `hooks`, `stores`, `lib`, `utils`, `types`). Shared code never imports from a feature.
- **No cross-feature imports.** If `features/map` and `features/console` both need something, it moves to shared (that is why `components/map-kit` and `components/route-chip` exist).
- **Public API = the component folder's `index.ts`.** Import `@/features/console/components/page-header`, never reach into `.../page-header/page-header`. Do not create a single feature-wide barrel: it drags heavy client modules (maplibre) into every page that touches the feature.
- **Where a type lives:** only used inside one feature → that feature's `types/`. Used by `app/`, `lib/` or several features → `@/types`.
- **Where a store lives:** owned by one feature → that feature's `stores/`. Shared by several features → `@/stores`.
- **Start colocated, promote on the second user.** Do not create shared code for a single consumer.
