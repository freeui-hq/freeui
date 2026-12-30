# FreeUI

<a href="https://freeui.dev">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./.github/readme/pieces-dark-still.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="./.github/readme/pieces-light-still.webp">
    <source media="(prefers-color-scheme: dark)" srcset="./.github/readme/pieces-dark.webp">
    <img src="./.github/readme/pieces-light.webp" width="1200" alt="Five pieces at work. The sun is dragged across a photo of a pool until it is night and the lanterns are lit. Hours spin on a wheel, a sticker is peeled off, a card slides out of a wallet and a tag is thrown.">
  </picture>
</a>

[Sun Slider](https://freeui.dev/components/sun-slider), [Wheel Picker](https://freeui.dev/components/wheel-picker), [Peel Sticker](https://freeui.dev/motion/peel-sticker), [Wallet Stack](https://freeui.dev/components/wallet-stack) and [Tag Pile](https://freeui.dev/motion/tag-pile), recorded in a browser. The photo is AI-generated.

Free, open-source animated components and page blocks for React, Tailwind CSS and Motion. Made for people, and for the AI agents that now build websites with them.

**Everything is MIT licensed:** components, blocks and templates. No paid tier, no license key, no account.

[简体中文](./README.zh-CN.md)

> Status: early release. The site and the registry are live at [freeui.dev](https://freeui.dev). The `@freeui` namespace is not in the shadcn registry index yet, so install by URL or register the namespace yourself as shown below.

## Why another UI library?

There are hundreds of component registries. The free ones mostly give you parts; the polished blocks and templates usually sit behind a paywall. FreeUI makes three commitments:

1. **Everything free.** Including the blocks and templates other libraries charge for.
2. **AI-native.** Every item carries a "when to use it" note and documented props, written so an agent can choose between items. The catalogue is published as [`llms.txt`](https://freeui.dev/llms.txt), as a shadcn registry (so the shadcn MCP server can search and install it), and every docs page has a copyable prompt.
3. **One system.** Every piece is styled only with shadcn/ui theme tokens and shares one motion language, so pieces from different pages still look like one product, and they take on your theme without edits.

## Quick start

You need React 19, Tailwind CSS v4 and shadcn/ui (`npx shadcn@latest init`). Next.js and Vite both work. On a new Next.js app, if the page turns serif after init, rename `--font-geist-sans` to `--font-sans` in `app/layout.tsx`.

```bash
npx shadcn@latest add https://freeui.dev/r/pricing-toggle.json
```

Installing several? Register the namespace once:

```bash
npx shadcn@latest registry add @freeui=https://freeui.dev/r/{name}.json
npx shadcn@latest add @freeui/hero-grid @freeui/features-bento @freeui/pricing-toggle
```

The CLI writes plain TypeScript into `components/ui` (components) or `components` (blocks) and installs `motion` when needed. From then on it is your code.

Starting a new site in Next.js? The SaaS landing template writes `app/page.tsx` and `app/not-found.tsx` and installs every block it uses:

```bash
npx shadcn@latest add https://freeui.dev/r/saas-landing.json
```

Starting an app? [Halcyon](./apps/finance-dashboard) is a complete finance dashboard in a project of its own, with its data, its tests and every screen ([live demo](https://freeui.dev/demo/finance-dashboard)):

```bash
npx create-next-app@latest my-dashboard --example https://github.com/freeui-hq/freeui/tree/main/apps/finance-dashboard
```

The other templates work the same way as the landing page: `ai-product`, `portfolio` and `studio` replace the home page, `changelog-page` adds `app/changelog`, and `docs-site` adds `app/docs`. To restyle everything at once, pick a colour, greys, corners and typefaces at [freeui.dev/themes](https://freeui.dev/themes) and paste the code it gives you into `globals.css` and `app/layout.tsx`.

Blocks and templates that show people or photos come with sample images. They are AI-generated, so nobody in them is real, and they load from freeui.dev until you swap in your own.

### With an AI agent

- **MCP:** after registering the namespace, run `npx shadcn@latest mcp init --client claude` (or `cursor`, `vscode`, `codex`, `opencode`). Then ask for "a pricing section from @freeui".
- **Skill:** `npx shadcn@latest add https://freeui.dev/r/freeui-skill.json` writes `.claude/skills/freeui/SKILL.md`, so Claude Code knows every item, when to use it, and which blocks make which page.
- **llms.txt:** point your agent at `https://freeui.dev/llms.txt` (catalogue, page recipes and the rules that keep a page from looking generated) or `/llms-full.txt` (with props and full source).
- **Answers made of UI:** `npx shadcn@latest add https://freeui.dev/r/openui.json` lets the model in your own app answer with FreeUI charts, tables, forms and approvals, through [OpenUI](https://github.com/thesysdev/openui). [Try it and read how](https://freeui.dev/docs/openui).
- **Prompts:** every component page has a **Copy prompt for AI** button.

## Scenes: photos and a hero builder

[Scenes](https://freeui.dev/scenes) works with any stack, with or without the components above.

- **Photo sets.** Each set is one art direction across the shapes a page needs, from a wide first screen to a tall photo for phones. Most have a night version of the wide photo for dark mode, and every set comes with the prompts that made it. The photos are AI-generated and free under CC0: no credit, use them for anything.
- **[Hero Builder](https://freeui.dev/scenes/hero-builder).** Compose a first screen from a photo, a layout, words, type and colour, then copy it as HTML, React, Vue, Svelte or a prompt for your agent.

## What's inside

**Templates:** SaaS Landing Page, AI Product Page, Event, Mobile App, Portfolio, Restaurant, Stay, Homes for Sale, Outdoor Brand, Studio, Changelog Page, Blog, Docs Site, AI Chat App, Agent Console. One command writes the pages and installs every block they use.

**Blocks:** Plain Navbar, Floating Navbar, Hero with Grid, Hero with Product Showcase, Hero with Prompt, App Showcase, Hero with Statement, Customers in a Sentence, Logo Marquee, Features List, Features Bento, Features with Tabs, Scroll Story, Services List, Stats Row, Stats with Ticker, Testimonial Quote, Testimonials Wall, Pricing with Toggle, Comparison Table, FAQ with Accordion, Waitlist Sign-up, Newsletter Sign-up, Contact Form, Sign-in Card, Chat Thread, Prompt Composer, AI Answer, Agent Steps, Voice Mode, Plan Editor, Approval Card, Agent Inbox, Run Timeline, Agent Tree, Autonomy Control, Dashboard Shell, Cash Flow, Spending Breakdown, Stat Cards, Watchlist, Transactions Table, Accounts Overview, Budget Progress, Upcoming Bills, Portfolio Performance, Holdings, Event Calendar, Review Queue, Changelog Timeline, Blog Cards, Article, Case Study, Docs Shell, Team Grid, Event Schedule, Bento Gallery, Work Grid, Plain Call to Action, Call to Action with Aurora, Footer with Columns, Not Found with Scramble, Hero with Photo, Hero with Editorial Photo, Process Tiles, Image Split, Photo Cards, Menu List, Visit Details, Photo Band, Call to Action with Photo.

**Components:** Shine Button, Copy Button, Async Button, Hold to Confirm Button, Spotlight Card, Tilt Card, Image Compare, Sun Slider, File Folder, Signature Pad, Flip Card, Wallet Stack, Segmented Control, Animated Tabs, Dock, Hotkeys, Stepper, OTP Field, Animated Input, Animated Combobox, Filter Bar, Wheel Picker, Mix Slider, Animated Checkbox, Animated Switch, Bar Chart, Donut Chart, Area Chart, Dot Chart, Sparkline, Data Table, Animated Tooltip, Animated Popover, Morph Dialog, Animated Drawer, Toast Stack, Command Palette, Status Badge, Receipt Printer, Auto Skeleton, Animated Accordion, Split View, Photo, Streaming Text, Model Picker, Voice Orb, Text Diff, Citation Editor, Tool Call, Usage Meter, Context Meter.

**Motion:** Text Reveal, Number Ticker, Text Shimmer, Scramble Text, Typewriter Text, Rotating Text, Split Text, Highlight Text, Underline Link, Letter Swap, Odometer, Aurora Background, Grid Background, Noise Background, Beams Background, Mesh Gradient, Dither Background, Shader Background, Contour Background, Silk Background, Ripple Grid, Reveal, Magnetic, Cursor Follower, Hover Preview, Swipe Stack, Peel Sticker, Tag Pile, Draggable, Glow Border, Press Ripple, Parallax, Scroll Progress, Scroll Scale, Sticky Stack, Horizontal Scroll, Scroll Words, Clip Reveal, Scroll Timeline, Page Transition, Reorder List, Filter Grid, Auto Height, Presence List, Marquee, Orbit, Float, Pulse Ring, Velocity Marquee, Loader.

**Icons:** 132 animated icons from Lucide's shapes: Arrow Right, Arrow Left, Arrow Up, Arrow Down, Arrow Up Right, Chevron Right, Chevron Left, Chevron Down, Chevron Up, External Link, Undo, Redo, Refresh, Maximize, Minimize, Log In, Log Out, Copy, Plus, X, Trash, Download, Upload, Pencil, Share, Link, Save, Scissors, Heart, Star, Bookmark, Thumbs Up, Archive, Filter, Check, Loader, Circle Check, Circle X, Circle Alert, Triangle Alert, Info, Circle Help, Badge Check, Shield Check, Loader Circle, Sparkles, Zap, Activity, Bell, Mail, Message Circle, Message Square, Send, Phone, At Sign, Inbox, Megaphone, Users, User Plus, RSS, Bell Ring, Play, Pause, Volume, Mute, Mic, Camera, Image, Video, Music, Skip Forward, Repeat, Headphones, Menu, Search, Settings, Home, Eye, Eye Off, Lock, Unlock, Layout Grid, Sliders, Ellipsis, Grip, Toggle, Panel Left, User, File, File Text, Folder, Folder Open, Paperclip, Clipboard, Database, Cloud Upload, Cloud Download, File Plus, Layers, Package, Cart, Bag, Credit Card, Wallet, Dollar, Tag, Gift, Receipt, Chart Bar, Chart Line, Chart Pie, Trending Up, Trending Down, Percent, Sun, Moon, Cloud, Cloud Rain, Snowflake, Clock, Calendar, Timer, Hourglass, Map Pin, Globe, Compass, Rocket, Lightbulb, Coffee, Flame, Key, Gauge.

**Scenes:** 24 sets of AI-generated photos, 156 in all: Coastal kitchen, Pine cabins, Townhouses, Upland, Colour studio, Night city, Glass forms, Sunlit studio, Morning café, Clean clinic, Desert modern, Playroom, Good dog, Liquid chrome, Film wedding, Greenhouse, Workshop, Alpine, Tropical resort, Paper craft, Dark still life, Concrete gym, Bright office, Deep space.

Most blocks share one fictional product, Kite, so they sit together on one page. SaaS Landing Page is that page; other templates show the same blocks as an AI product, a changelog and more.

## Develop

```bash
pnpm install
pnpm dev          # builds the registry, then starts the docs site
pnpm build        # registry + production build
pnpm typecheck
pnpm smoke        # loads the built site in WebKit and Firefox
pnpm visual       # screenshots and reduced-motion check in Chromium
```

```
registry/
  catalog.ts              single source of truth: every item's metadata
  freeui/ui/              component sources (installed to components/ui)
  freeui/blocks/          block sources (installed to components)
  freeui/templates/       template pages (installed to app/)
  freeui/examples/        live demos, also published as registry:example items
scripts/build-registry.ts checks imports, writes registry.json and the demo index
app/                      the docs site, llms.txt and llms-full.txt
public/r/                 generated registry JSON served to the shadcn CLI
```

## Contributing

New components, blocks, fixes and translations are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the quality bar, and [ROADMAP.md](./ROADMAP.md) for what is planned.

## License

[MIT](./LICENSE). Use it in personal, client and commercial work. The Scenes photos are free under CC0.
