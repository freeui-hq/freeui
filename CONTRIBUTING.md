# Contributing to FreeUI

Thanks for helping. FreeUI only works if every piece meets the same bar, so this guide is mostly that bar.

## Propose an item

Open an issue with the "Propose a component, block or template" form. Describe the job it does and when someone would reach for it, rather than how it looks somewhere else. Once a maintainer agrees, build it as described below and link the issue from your pull request. Fixes and small improvements need no proposal.

## Add a component or block

1. **Source.** Write `registry/freeui/ui/<name>.tsx` (component or motion) or `registry/freeui/blocks/<name>.tsx` (block). A piece whose job is to move, such as a scroll effect, moving text, a pointer effect, a loop or a background, is `kind: "motion"`; it installs like a component.
2. **Demo.** Write `registry/freeui/examples/<name>-demo.tsx` with a default export showing realistic use.
3. **Catalogue.** Add an entry to `registry/catalog.ts`: title, one-sentence description, category, `whenToUse`, props, npm `dependencies` and FreeUI items it `uses`. Then run `pnpm readme`, which adds it to the lists in both READMEs; CI fails if they are behind.
4. **Check.** `pnpm registry:build && pnpm typecheck && pnpm build`. The registry build fails if an import is undeclared, a relative import would break after install, or `uses` is out of date. If you touched layout or motion, also run `pnpm smoke`: it loads the built site in WebKit and Firefox and fails on errors or overflow (run `pnpm exec playwright install webkit firefox` once first). Then run `pnpm visual` (Chromium, `pnpm exec playwright install chromium` once): it fails if a page with reduced motion settles somewhere different from full motion, or if a screenshot drifts from its committed baseline. CI runs all of these on every pull request.
5. **Look.** `pnpm dev`, open `/components/<name>` (or `/motion/<name>`, `/blocks/<name>`) in light, dark and at phone width.
6. **Install it for real** when you change how items install. Run `REGISTRY_URL=http://127.0.0.1:3311 pnpm registry:build`, serve `public/` on that port (`python3 -m http.server 3311 --directory public`), then in a fresh `create-next-app` project with shadcn/ui run `npx shadcn@latest add http://127.0.0.1:3311/r/<name>.json` and `next build`.

## Add a template

A template is a whole site made of blocks. Put its pages in `registry/freeui/templates/<name>/` (`page.tsx`, and `not-found.tsx` if it has one), importing blocks as `@/registry/freeui/blocks/<name>`. In the catalogue, give it `kind: "template"`, list each page with the path it lands at in the app (`pages: [{ path, target: "app/page.tsx" }]`), and list every block in `uses`. The registry build writes install-ready copies whose imports point at the installed blocks. To share a module such as sample data between a template's files, list it in `pages` with its target (`app/dashboard/data.ts`) and import it as `@/registry/freeui/templates/<name>/data`. The copies import it from its target as `@/app/dashboard/data`, and the build rejects imports of another template's files. Templates use the blocks' props for their copy; if a template needs a layout a block cannot do, improve the block.

## Add an icon

Icons are Lucide's shapes (https://lucide.dev) with motion of our own. Add one to `registry/icons.ts` (name, the Lucide icon it comes from, title, category, what the motion does, tags) and write `registry/freeui/icons/<name>-icon.tsx`, exporting `<Name>Icon` with `data-slot="<name>-icon"`. Draw inside `AnimatedIcon` from `@/registry/freeui/ui/animated-icon`, which sets the grid, the stroke and what plays the motion; the shapes are motion elements with a `normal` and an `animate` variant.

- **Shapes stay Lucide's.** Copy the geometry from `node_modules/lucide-react/dist/esm/icons/<name>.mjs`. You may split a path, group paths or reverse a path's direction so it draws the right way, but the icon at rest must look exactly like Lucide's.
- **Rest is the icon.** The `normal` variant is the plain shape, and `animate` ends where it started, so an icon never stops halfway. Reduced motion keeps icons still, which the shell does for you.
- **Motion says what the icon means**: a bell rings, a trash lid lifts, a download arrow drops. Keep it short (0.4 to 0.9 s) and small, within a few units of the grid.
- **Draw-ins** animate `pathLength` up to 1.05 rather than 1, with `pathSpacing: 2`: browsers measure curves a little short, so a dash of exactly 1 can stop before the end, and a short gap lets the next dash show as a dot at the far end.
- **The notice travels with the file.** Every icon carries Lucide's ISC notice in a comment at the top, and icons Lucide lists as derived from Feather also carry Feather's MIT notice. `pnpm registry:build` checks both. This is the one place FreeUI reuses another library's work, because Lucide's licence allows it and shadcn/ui projects already use these shapes.

## Change what models can answer with

`registry/freeui/openui/openui.tsx` holds the pieces of [FreeUI for OpenUI](https://freeui.dev/docs/openui). What a model must know goes in a piece's `description`: notes on its props never reach the prompt. Make a prop optional when you can, because OpenUI drops the whole piece when a required one is wrong. Use a new piece in `lib/openui-answers.ts`, which the page and `tests/openui.spec.ts` play. Then `pnpm openui:eval <model>` asks a real model; it needs an apimart key and costs money.

## The quality bar

**One self-contained file.** Import only from `react`, `motion/react`, `@/lib/utils` and other FreeUI items through `@/registry/freeui/ui/...`. No relative imports: they break after `shadcn add`. Keep keyframes inside the file (see `marquee.tsx`: a React 19 `<style href precedence>` tag is hoisted and de-duplicated).

**Theme tokens only.** Use `bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, `border-border`, `bg-muted`, `bg-accent`, `ring-ring`. In inline styles use `var(--primary)` and friends, or relative colours such as `oklch(from var(--primary) l c calc(h + 40))`. Pure `white`/`black` with alpha are fine for light effects. Hex colours are not.

**Sample photos.** Icons and decorative backgrounds stay code, so they follow the theme. People and covers can be photos: a WebP in `public/images/people` (256×256) or `public/images/covers` (long edge 1600 or less), referenced from the root as `/images/...`. `pnpm registry:build` points installed copies at freeui.dev. Put the photo on a layer above a fallback, such as initials under an avatar, as a CSS background: if it fails to load, the fallback shows instead of a broken-image icon.

**Scenes.** The photo sets in `registry/photos.ts` stand apart from the library: their pages at `/scenes` and the Hero Builder name no UI library, and the builder's code (`lib/scenes/`) writes plain HTML and CSS, so it works in any stack. A new set is one art direction (its `style`) across the shapes a page needs: a 21:9 opener with a night version, a 9:16 for phones, details at 4:3, 3:2 and 1:1. Keep its look unlike the sets already there. `pnpm photos` generates what is missing with the apimart key in `APIMART_API_KEY` or `~/.config/apimart/key`, keeps the originals in `.photos/` (ignored) and encodes WebP into `public/images/scenes`; `pnpm photos <set> --redo` makes a set again. Look at every photo before committing it: no text, no faces unless the set allows them, and night versions that keep the day photo's layout. Blocks that take a scene photo go through the Photo component.

**Home page.** Its templates are pictures of the built site, light and dark, listed in `components/site/home/showcase.ts`. After changing the list or the first screen of a template on it, run `pnpm build && pnpm shots` and commit `public/images/templates`.

**Samples, not claims.** Default copy is about Kite, a made-up product, so nobody mistakes it for the real thing; `registry/samples.ts` lists the made-up names that agents are told to search for before they ship. A default never claims proof it does not have: customer logos are placeholders that say so, a hero's proof line, a store rating and a count stay off until passed, and people who vouch for something (a quote, a team, faces beside a claim) show initials, not sample photos. Decoration is opt-in too: a glow behind a hero is `glow` and a shine across a block's main button is `shine`, both off by default, because a page that stacks the defaults should still not read as generated.

**Decoration is marked, and has a plain neighbour.** A background, or an effect people now take for AI-made such as a shine, a spotlight or a tilt, goes through `decorative()` in the catalogue: its `whenToUse` then says so first, and the rules agents get count it as the site's one piece of decoration. Each kind of marketing section also has a block tagged `plain` that says the same with nothing drawn around it, such as Plain Call to Action beside Call to Action with Aurora. A new decorated block names its plain neighbour in `whenToUse`, and recipes use the plain one unless the page needs the other.

**The last few pixels.** Nobody can name what is wrong with a page whose lines miss each other by one pixel, but it looks unfinished. `tests/details.spec.ts` measures every preview page for these, at desktop and phone width:
- Lines that meet are one line. A sidebar's header and the page's header end at the same height, borders included (`h-14 border-b` on both, not `h-14` inside a bordered box on one).
- Depth is three levels, all from tokens. A card is `border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30`. The details inside it sit in a well, `rounded-xl bg-muted/60 dark:bg-background/50`, rather than between two lines. An outline button on it adds `dark:bg-input/30 dark:hover:bg-input/50`, and one that changes that button's background has to change the `dark:` one too.
- Cards that can share a column start their text at the same place. A card's inset is `p-5`, or `px-5` on each part, at every width: a `sm:` padding follows the window, not the column the card is in.
- A figure of `text-2xl` or larger, such as a balance or a price, is `font-medium`: its size already makes it the first thing read. This one is not measured.
- A corner is never rounder than the corner it sits in. Pills and circles are a shape of their own.

**Accessible.** Native elements first. Visible focus (`focus-visible:ring-[3px] focus-visible:ring-ring/50`). Icon-only buttons get an `aria-label`. Decorative layers get `aria-hidden` and `pointer-events-none`. Animated text keeps a screen-reader copy. Duplicated content (marquees) is `aria-hidden` and `inert`.

**Reduced motion.** Every animation has a reduced-motion branch: `useReducedMotion()` from `motion/react`, or a `prefers-reduced-motion` media query for CSS animations. The static HTML is rendered before the preference is known, so it always shows the full-motion first frame. Give both branches the same `initial` state and change only the transition (see `text-reveal.tsx`), or the reduced branch leaves text blurred or shifted.

**One motion language.**
- Entrances: ease `[0.22, 1, 0.36, 1]`, 0.4 to 0.7 s.
- Interaction: springs around `stiffness 400, damping 32`; softer for cursor-following.
- Loops only where looping is the point (marquee, shimmer, aurora), and calm.
- Motion should answer an action or draw attention once. Never animate for its own sake.

**Deterministic render.** No `new Date()`, `Math.random()` or other values that change between renders while rendering; read them in effects or event handlers. New Next.js apps prerender with Cache Components, which rejects them and fails the build.

**Lint clean.** Installed files must pass the user's own `pnpm lint`, so `pnpm lint` runs the ESLint config a new Next.js app ships with over `registry/freeui`. Derive values during render, or adjust state during render when a prop changes, instead of setting state in an effect. Read refs only in effects and event handlers.

**Server-friendly.** Add `"use client"` only when the file uses hooks, refs or event handlers. Pure-CSS components (Shine Button, Marquee) stay usable in Server Components.

**Composable.** Accept `className` and merge it last with `cn`. Spread remaining props onto the root element. Set `data-slot="<name>"` on the root. Buttons that may render as links support both `asChild` (Radix projects) and `render` (Base UI projects); the shadcn CLI rewrites one into the other.

**Original work.** Common patterns (a marquee, a shine on hover) are fair game. Copying code, designs or copy from another library, especially a paid one, is not. Write it yourself.

**Written for agents too.** `description` says what it is in one sentence. `whenToUse` says when to pick it, and when not to, so an agent can choose between similar items. That is its first paragraph. How the item behaves goes in the paragraphs after it, one subject each, which the item page lists under "Good to know". `pnpm registry:build` refuses a paragraph that is too long.

## Pull requests

- One item (or one fix) per pull request. The template lists the checks.
- Include a short screen recording or screenshots in light and dark.
- Say which browsers you checked. We support the last two versions of Chrome, Safari, Firefox and Edge.
