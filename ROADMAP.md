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

## Done: backgrounds, page transitions and a studio (1.2)

- [x] A studio or agency template: Studio, with Hero with Statement, Work Grid, Services List and Case Study.
- [x] Page transitions between routes, with a reduced-motion fallback: Page Transition, with covers that grow into the next page.
- [x] More WebGL backgrounds: Contour Background, Silk Background, Ripple Grid, and Shader Background to write your own on.
- [x] Call to Action with Aurora taking two equal actions, such as both app stores.
- [x] Five Charts and data components (Bar Chart, Donut Chart, Area Chart, Sparkline, Data Table) and eleven Dashboards blocks.
- [x] Halcyon, a complete finance dashboard made of them, as a project of its own in `apps/finance-dashboard`. It took the place of the six-page template of the same name.
- [x] Numbers and dates outside en-US: the server and the browser can format them differently, and neither is thrown away. `tests/hydration.spec.ts` holds every preview to it.
- [x] What building a whole app with the blocks turned up: cards that line up, 44px to press on a touch screen, and charts that keep a small change looking small.

## Done: parts for apps (1.3)

What people build an app from, where shadcn/ui's own parts stop. Each one does something those do not, with no dependency beyond React and Motion.

- [x] Overlays: Animated Popover, Morph Dialog, which grows out of the button that opens it, and Animated Drawer, which a finger throws away on a phone.
- [x] Choosing: Animated Combobox, Filter Bar, Animated Checkbox, Animated Switch, and Mix Slider, which splits a whole between several parts.
- [x] Getting around: Split View, Stepper, and Hotkeys.
- [x] Reviewing what an AI wrote: Text Diff, Citation Editor, and the Review Queue block that puts them together.
- [x] Planning: the Event Calendar block, where things are dragged to another day or time.
- [x] Feedback: Status Badge, and Auto Skeleton, drawn from the thing that is loading.
- [x] Rows to check and a current one in Data Table, a slot in Dashboard Shell's sidebar, and a small Hold to Confirm Button.

## Later: community

- [x] Proposal process: an issue form for new items, agreed before anyone builds them, and a pull request checklist.
- [ ] Showcase of sites built with FreeUI.
- [ ] Sponsorship (GitHub Sponsors or Open Collective) to keep everything free.
- [ ] Community ports (Vue, Svelte) if there is demand.
