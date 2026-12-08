# Roadmap

FreeUI wins on three things: everything is free (blocks and templates included), it is built for AI agents as much as for people, and every piece belongs to one design system. Quantity comes after those.

## Done: foundation

- Registry pipeline: `registry/catalog.ts` → checks → `registry.json` → `shadcn build` → `public/r/*.json`.
- Verified end to end: a fresh Next.js + shadcn project installs FreeUI by URL and by `@freeui/<name>`, type-checks and builds, and picks up its own theme.
- Docs site: live gallery, item pages (preview, code, install, props, source, copy-prompt), iframe block previews at desktop, tablet and phone widths.
- AI surfaces: `/llms.txt`, `/llms-full.txt`, `registry:example` items for the shadcn MCP, prompts on every page.
- 12 components and 7 blocks that stack into a full landing page.

## Next: launch (v0.1)

- [x] Name, domain and GitHub org: FreeUI, freeui.dev, github.com/freeui-hq/freeui.
- [x] Deploy: a static export on Cloudflare. CI runs the build, typecheck, `shadcn registry validate` and a WebKit and Firefox smoke test, then deploys from main.
- [ ] List `@freeui` in the shadcn registry index so `npx shadcn add @freeui/x` works with no setup.
- [x] Favicon and Open Graph image.
- [ ] ⌘K search, Chinese docs.
- [x] First new components: Async Button, Scramble Text, Animated Accordion.
- [ ] About 17 more components: typewriter text, hold-to-confirm button, animated tabs, dock, toast, tooltip, tilt and flip cards, image compare, beams and noise backgrounds, animated input and OTP field.
- [x] First new blocks: Floating Navbar, Hero with Product Showcase, Stats with Ticker, FAQ with Accordion, Waitlist Sign-up, Not Found with Scramble.
- [ ] About 9 more blocks: another hero, team, blog list, sign-in, contact, changelog, comparison table, newsletter, bento gallery.
- [x] The first template, pulled forward from v0.2: SaaS Landing Page. One command writes app/page.tsx and app/not-found.tsx and installs every block.
- [ ] Visual regression tests (Playwright screenshots per demo, light and dark).

## Then: whole sites and deeper AI (v0.2)

- [ ] More templates: AI product, portfolio, docs, changelog. One command, whole site, like SaaS Landing Page.
- [ ] A FreeUI agent skill that teaches page composition (which blocks in which order for which kind of site) and the design rules.
- [ ] Page recipes in `llms.txt`, e.g. "SaaS landing = hero, logos, features, testimonials, pricing, CTA, footer".
- [ ] Theme builder: pick a brand colour, get shadcn tokens for light and dark.

## Later: community

- [ ] Proposal and design-review process for new items.
- [ ] Showcase of sites built with FreeUI.
- [ ] Sponsorship (GitHub Sponsors or Open Collective) to keep everything free.
- [ ] Community ports (Vue, Svelte) if there is demand.
