<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Working on Halcyon

Halcyon is a personal finance app: accounts, spending, budgets, bills, goals and investments for one person, over a year of sample data. It is a template, so someone else will read every file and make it theirs. Keep it plain, small and finished.

### Where things are

- `app/(app)/<page>/page.tsx`: a server file with the page's `metadata`, rendering one client component from `components/app/<page>/`. `app/(auth)` holds sign-in. The sidebar is the `nav` list in `components/app/shell.tsx`.
- `components/app/`: the app's own components, a folder for each page. Shared ones sit at the top: `Panel` (every card), `PageHeader` (the top of every page), `Empty` (a page with nothing on it yet), `ViewAll`, `Change` (a rise or fall), `CategoryMark`, `Field` and `AmountField` (forms), `toast()`.
- `components/ui/` and `components/*.tsx`: installed from FreeUI (https://freeui.dev) and shadcn/ui. Installing one again overwrites it, so change the app's own components instead when you can.
- `lib/data.ts`: `loadState()`, the one place the data comes from. Only that reads the sample, in `lib/finance/sample/`.
- `lib/finance/`: the arithmetic. Pure functions of the state, which is `State` in `types.ts`, with unit tests in `tests/unit`. No React, no clock, no randomness. `check.ts` there checks what comes from outside the app, so a new field of `State` has to be added to it.
- `lib/store.ts`: the state in the browser, and every change to it. Read it with `useStore("transactions")` or `useAppState()`; change it by calling a function from there, which returns one that undoes it. Nothing else writes to localStorage except `lib/display.ts` (theme, hidden amounts).
- `lib/categories.ts`: what money is spent on, in one list.
- `lib/dialogs.ts`: opens the dialogs for a transaction, an account, a bill and moving money from any page.
- `lib/address.tsx`: what a page is showing, such as its month, kept in its address for a reload, Back and links. `lib/paths.ts`: `transactionsPath()`, the way to the transactions behind a figure.
- `lib/format.ts`: every number and date people see, and the amounts they type. `lib/config.ts`: the name, the currency and the locale.

### Rules

- A figure is worked out once, in `lib/finance`, and every page that shows it calls the same function. Two pages never disagree. What came in and went out is always `inAndOut()`, which knows about refunds.
- Anyone's state will do. An account is found by its `kind`, and there may be none of it, or three. Any list may be empty, and then the page says what will be there and leads to it.
- Never `new Date()` without an argument, `Date.now()` or `Math.random()` while rendering, and never `toLocaleString()`. Today is `state.today`.
- Colour comes from the theme's tokens: `bg-card`, `text-muted-foreground`, `bg-primary`, `text-positive`, `text-destructive`, `text-warm`, `var(--chart-1)` to `var(--chart-5)`. No hex colours. `warm` is for what needs care: owed, late or over. What comes in or is kept is `positive`.
- Plain is the look: white cards, thin borders, one blue. No gradients, no glows and no drawings for decoration. Where a page wants a picture, it is a photograph, in `public/photos`.
- Set figures in `tabular-nums`. That lines them up and is also what Hide amounts blurs, so leave it off dates.
- A change people make answers with a toast, and one that removes something offers Undo.
- Every control works with the keyboard, has a visible focus ring and a name. Colour never carries meaning alone.
- A finger has 44px to press. On a touch screen `app/globals.css` gives every button and link that much, so leave room between two of them there, with `pointer-coarse:`.
- When what has the focus goes, as a bill's Pay button does, `lib/focus.ts` passes it to the next one in the list or to the heading. So lists are `<ul>` or `<table>`, in a `Panel` or another `<section>` with a heading.
- Motion answers an action or draws the eye once. Ease `[0.22, 1, 0.36, 1]`. `useReducedMotion` or a media query turns it off.
- Every page works at 360px wide without scrolling sideways, in light and dark.
- Copy is plain and short, in sentence case. Say what to do next when something is empty or wrong.

### Before you finish

`pnpm lint && pnpm typecheck && pnpm test && pnpm build`, then look at what you changed in a browser.
