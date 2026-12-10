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
- [x] ⌘K search across every item and docs section, built on FreeUI's own Command Palette.
- [ ] Chinese docs (on hold).
- [x] New components so far: Async Button, Scramble Text, Animated Accordion, Animated Tabs, Typewriter Text, Hold to Confirm Button, Tilt Card.
- [x] Ten more components: Dock, Toast Stack, Animated Tooltip, Flip Card, Image Compare, Beams Background, Noise Background, Animated Input, OTP Field and Command Palette.
- [x] New blocks so far: Floating Navbar, Hero with Product Showcase, Hero with Prompt, Features with Tabs, Stats with Ticker, FAQ with Accordion, Waitlist Sign-up, Contact Form, Changelog Timeline, Blog Cards, Team Grid, Not Found with Scramble.
- [x] More blocks: Sign-in Card, Comparison Table, Newsletter Sign-up, Bento Gallery and Docs Shell.
- [x] The first template, pulled forward from v0.2: SaaS Landing Page. One command writes app/page.tsx and app/not-found.tsx and installs every block.
- [x] Visual checks in CI: a screenshot of every preview page in light and dark against committed Linux baselines, and a reduced-motion check that every page settles where full motion does.

## Then: whole sites and deeper AI (v0.2)

- [x] More templates: AI Product Page, Portfolio, Docs Site and Changelog Page. One command each, like SaaS Landing Page.
- [x] A FreeUI agent skill for Claude Code, generated from the catalogue: every item with when to use it, the rules, and page recipes.
- [x] Page recipes in `llms.txt`, the skill and the docs: which blocks make which page, in order, with one install command.
- [x] Theme builder at /themes: pick a colour, greys and corners, preview real items in light and dark, copy the CSS.

## Done: AI, motion and more templates (1.1)

- [x] AI pack: Streaming Text, Model Picker and Voice Orb; Chat Thread, Prompt Composer, AI Answer with sources, Agent Steps and Voice Mode; the AI Chat App template.
- [x] Motion library: seven Reveal presets and RevealGroup for staggers, Parallax, Scroll Progress, Mesh Gradient and Dither Background (WebGL, with a CSS first paint and fallback), and the Scroll Story block.
- [x] /motion: a playground for the Reveal presets, and the house motion tokens shown working.
- [x] Three more templates with the blocks they are built from: Event (Event Schedule), Mobile App (App Showcase) and Blog (Article).
- [x] Block previews in the docs render Desktop at the lg breakpoint, scaled to fit, so blocks show their desktop layout.

## Next (1.2)

Proposed for 1.1 and left out of its plan, so still open:

- [ ] A studio or agency template.
- [ ] Page transitions between routes, with a reduced-motion fallback.
- [ ] More WebGL backgrounds alongside Mesh Gradient and Dither Background.
- [ ] Call to Action with Aurora taking two equal actions, such as both app stores.

Added since:

- [x] Five Charts and data components (Bar Chart, Donut Chart, Area Chart, Sparkline, Data Table) and eleven Dashboards blocks.
- [x] Halcyon, a complete finance dashboard made of them, as a project of its own in `apps/finance-dashboard`. It took the place of the six-page template of the same name.
- [ ] Numbers and dates that format the same on the server and in the browser outside en-US. Today a non-US `locale` can differ between Node's and the browser's Intl data, which React reports as a hydration mismatch.

## Later: community

- [x] Proposal process: an issue form for new items, agreed before anyone builds them, and a pull request checklist.
- [ ] Showcase of sites built with FreeUI.
- [ ] Sponsorship (GitHub Sponsors or Open Collective) to keep everything free.
- [ ] Community ports (Vue, Svelte) if there is demand.
