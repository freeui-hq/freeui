<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Working on FreeUI

FreeUI is a free (MIT) registry of animated React components and page blocks, plus the docs site that shows them. Read `CONTRIBUTING.md` for the quality bar; the essentials:

- `registry/catalog.ts` is the single source of truth. Every component, motion piece or block has a source file, a `<name>-demo.tsx` in `registry/freeui/examples/`, and a catalogue entry.
- `pnpm registry:build` checks imports and regenerates `registry.json`, `__registry__/demos.tsx` and `public/r/`. Never edit those generated files by hand.
- Registry sources import only `react`, `motion/react`, `@/lib/utils` and other items via `@/registry/freeui/ui/<name>`. No relative imports.
- Style with shadcn/ui tokens only (`bg-primary`, `text-muted-foreground`, `border-border`, `var(--primary)`). No hex colours.
- Every animation needs a reduced-motion branch. Entrance ease is `[0.22, 1, 0.36, 1]`.
- Templates live in `registry/freeui/templates/<name>/` and compose blocks through their props. The registry build writes install copies to `__registry__/templates/` (generated, excluded from tsc).
- Site-only code lives in `app/` and `components/site/`; it may use `lucide-react` and the `font-display` class, registry code may not.
- The site is a static export (`output: "export"`) served from Cloudflare static assets via `wrangler.jsonc`. Nothing may need a server at request time: no cookies, `headers()`, Server Actions, ISR or proxy. Response headers go in `public/_headers`; dynamic routes need `generateStaticParams` and `dynamicParams = false`.
- Before finishing: `pnpm registry:build && pnpm typecheck && pnpm build`. After layout or motion changes, also `pnpm smoke` (WebKit and Firefox) and `pnpm visual` (Chromium: screenshots, and reduced motion settling where full motion does). CI runs both on every pull request.
