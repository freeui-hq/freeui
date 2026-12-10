# Halcyon

A personal finance app to start yours from: accounts, cards, transactions, budgets, bills, savings goals, investments and reports, for one person, over a year of sample data that adds up. Light and dark, phone to wide screen, keyboard and screen reader.

Built with [FreeUI](https://freeui.dev), [shadcn/ui](https://ui.shadcn.com), Next.js 16, React 19, Tailwind CSS 4 and Motion. Every file is yours. MIT.

<p>
  <img src="./docs/overview-light.webp" width="49%" alt="The overview in the light theme: net worth drawn as the surface of calm water, what is left to spend this month, what needs attention, and every account" />
  <img src="./docs/overview-dark.webp" width="49%" alt="The same page in the dark theme" />
</p>

## Start

```bash
npx create-next-app@latest my-dashboard --example https://github.com/freeui-hq/freeui/tree/main/apps/finance-dashboard
cd my-dashboard
npm run dev
```

Open http://localhost:3000. You are Amara Mensah, and it is December 9, 2026. Add a transaction, move money, pay a bill, set a budget: what you change stays in your browser, and Settings puts the sample data back.

## What is in it

| Page | What it does |
| --- | --- |
| Overview | Net worth over time, what is left to spend this month, what needs doing, every account, cash flow, spending, bills, goals and the market |
| Ask Halcyon | Answers questions about the money ("how much did I spend on dining in November?"), worked out in the browser with no model |
| Transactions | Search, filter, sort, receipts, add, edit, delete with Undo, CSV import and export |
| Accounts | What you have and owe, net worth over time, and a page for each account |
| Cards | Freeze, monthly limits, where a card may be used |
| Budgets | Each month against its limits, where it stands today, and the limits themselves |
| Bills | A calendar of bills, subscriptions and pay, and paying what is due |
| Goals | Savings shared out between goals, and when each will be reached |
| Investments | The portfolio, what is in it, and a page for each holding |
| Reports | Where the money came from and went, day by day and month by month, to print or export |
| Settings | Profile, theme, alerts, two-step sign-in, your data |
| Sign in, sign up, forgot password | The screens, ready for your authentication |

Also: search over everything (<kbd>⌘K</kbd>), an eye in the top bar that hides every amount, notifications, and a page for what cannot be found.

## Make it yours

**Name and look.** The name, currency and locale are in `lib/config.ts`, the mark in `components/app/logo.tsx`, and every colour in `app/globals.css`, as [shadcn/ui tokens](https://ui.shadcn.com/docs/theming). FreeUI's [theme builder](https://freeui.dev/themes) writes a set for you.

**Pages.** A page is a folder in `app/(app)` and a line in the `nav` list of `components/app/shell.tsx`. Its parts are in the folder of the same name in `components/app`.

**Blocks.** The charts, tables and cards come from FreeUI and are in `components/`, yours to change. To add one, such as the [waitlist](https://freeui.dev/blocks/waitlist-signup):

```bash
npx shadcn@latest add https://freeui.dev/r/waitlist-signup.json
```

## Connect your own data

The app is in three layers, and only one of them knows where data comes from.

1. **`lib/finance`** is the arithmetic: balances, cash flow, budgets, bills, goals, positions. Pure functions over the shapes in `types.ts`. Keep it.
2. **`lib/store.ts`** is the state, and every change that can be made to it. Replace the body of each function with a call to your API, and fill the first state from it. The pages do not change.
3. **`lib/finance/sample`** is Amara's year. Delete it when your own data arrives. `TODAY` in `lib/config.ts` goes with it.

**Sign-in.** The forms in `app/(auth)` accept anything. Send them to your provider, then keep people out of `app/(app)` until they have signed in: check the session in [`app/(app)/layout.tsx`](https://nextjs.org/docs/app/guides/authentication), or in a proxy.

**A model for Ask Halcyon.** `lib/assistant` answers by matching words. To use a language model, replace its `answer()` with a call that streams text. Give the model the figures from `lib/finance` as tools rather than the transactions, and the numbers stay right.

## Check it

```bash
pnpm lint        # ESLint, as a new Next.js app sets it up
pnpm typecheck
pnpm test        # the arithmetic
pnpm test:e2e    # the app in Chromium, WebKit and on a phone
```

The first time, `pnpm exec playwright install chromium webkit`.

## Put it online

Any host for Next.js takes it as it is. Every page is static, so it also runs as plain files on any static host:

```bash
STATIC_EXPORT=1 pnpm build   # writes out/
```

## Good to know

- Amara, the companies, the funds and the prices are made up. The sample data and the totals on every page come from the same 508 transactions, and the unit tests hold them to it.
- Nothing here moves money or gives advice. Before you put real accounts behind it, read up on what your country asks of people who do.
