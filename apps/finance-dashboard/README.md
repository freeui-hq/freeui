# Halcyon

A personal finance app to start yours from: accounts, cards, transactions, budgets, bills, savings goals, investments and reports, for one person, over a year of sample data that adds up. Light and dark, phone to wide screen, keyboard and screen reader.

Built with [FreeUI](https://freeui.dev), [shadcn/ui](https://ui.shadcn.com), Next.js 16, React 19, Tailwind CSS 4 and Motion. Every file is yours. MIT.

<p>
  <img src="./docs/overview-light.webp" width="49%" alt="The overview in the light theme: net worth over six months, what is left to spend this month, what needs attention, and every account" />
  <img src="./docs/overview-dark.webp" width="49%" alt="The same page in the dark theme" />
</p>

## Start

```bash
npx create-next-app@latest my-dashboard --example https://github.com/freeui-hq/freeui/tree/main/apps/finance-dashboard
cd my-dashboard
npm run dev
```

Open http://localhost:3000. You are Amara Mensah, and it is December 9, 2026. Add a transaction, move money, pay a bill, set a limit: what you change stays in your browser. Settings can put the sample data back, or clear it all, so that you can begin with your own.

## What is in it

| Page | What it does |
| --- | --- |
| Overview | Net worth over time, what is left to spend this month, what needs doing, every account, cash flow, spending, bills, goals and the market |
| Ask Halcyon | Answers questions about the money ("how much did I spend on dining in November?"), worked out in the browser with no model |
| Transactions | Search, filter, sort, receipts, add, edit, delete with Undo, CSV import and export |
| Accounts | What you have and owe, net worth over time, and a page for each account, to add, change and remove |
| Cards | Freeze, monthly limits, where a card may be used |
| Budgets | Each month against its limits, where it stands today, and the limits themselves |
| Bills | A calendar of bills, subscriptions, pay and transfers, to add, change, pay and stop |
| Goals | Savings shared out between goals, and when each will be reached |
| Investments | The portfolio, what is in it, and a page for each holding |
| Reports | Where the money came from and went, day by day and month by month, to print or export |
| Settings | Profile, theme, alerts, two-step sign-in, your data in a file and back, and starting with nothing |
| Sign in, sign up, forgot password | The screens, ready for your authentication |

Also: search over everything (<kbd>⌘K</kbd>), an eye in the top bar that hides every amount, notifications, something to say on every page before there is anything on it, and a page for what cannot be found.

## Make it yours

**Name and look.** The name, currency and locale are in `lib/config.ts`, the mark in `components/app/logo.tsx`, and every colour in `app/globals.css`, as [shadcn/ui tokens](https://ui.shadcn.com/docs/theming). They are FreeUI's own, and its [theme builder](https://freeui.dev/themes) writes another set for you. The bank cards take theirs from them too. The icons of its tab are `app/icon.svg` and `app/apple-icon.png`, the colour around it is in `app/layout.tsx`, and the two photographs, beside the sign-in form and where there is no account yet, are in `public/photos`.

**Categories.** What money is spent on is one list, in `lib/categories.ts`.

**Pages.** A page is a folder in `app/(app)` and a line in the `nav` list of `components/app/shell.tsx`. Its parts are in the folder of the same name in `components/app`.

**Blocks.** The charts, tables and cards come from FreeUI and are in `components/`, yours to change. To add one, such as [questions and answers](https://freeui.dev/blocks/faq-accordion):

```bash
npx shadcn@latest add https://freeui.dev/r/faq-accordion.json
```

Keep your own copy when it asks to overwrite a component the app has already.

## Connect your own data

`lib/data.ts` fetches the data, `lib/store.ts` makes the changes people ask for, and `lib/finance` works out every figure from the two. Putting your own data behind the app takes three steps, and leaves the pages and the arithmetic as they are.

### 1. Fetch it

`loadState()` in `lib/data.ts` returns everything the app knows about whoever is signed in, as one object: the `State` in `lib/finance/types.ts`. Have it ask your API in place of the sample:

```ts
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import type { State } from "@/lib/finance/types"

export const loadState = cache(async (): Promise<State> => {
  const session = (await cookies()).get("session")
  if (!session) redirect("/sign-in")

  const response = await fetch(`${process.env.API_URL}/state`, {
    headers: { Authorization: `Bearer ${session.value}` },
  })
  // The session is over.
  if (response.status === 401) redirect("/sign-in")
  if (!response.ok) throw new Error(`The API answered with ${response.status}.`)
  return response.json()
})
```

The app shows its outline until that returns, and a way to try again if it throws. If what comes back is not a `State`, the error in your server's log says which part of it is wrong. `today` is the date where the person is, and `since` is the first day you know anything about. A transaction can say which bill it paid in `settles`, such as `rent:2026-12`. One that does not is matched to a bill by its account, its name, its amount and its day. Any list may be empty, and its page then says what will be there. All of it goes to the browser with the first page, so send the years people look at rather than all there are.

### 2. Take out the sample

Delete the folder `lib/finance/sample`, the browser tests in `tests/e2e`, which are all about Amara and her dollars, and the unit tests that count on her figures. This lists those:

```bash
grep -l finance/sample tests/unit/*
```

The others stay: they hold the arithmetic to its rules, whoever's money it is. Two things on the pages go as well: "Put the sample data back" in Settings, which is in `data-section.tsx`, and `start-again.tsx`, which offers the sample when a page has failed.

Now `pnpm lint && pnpm typecheck && pnpm test && pnpm build` should pass, and every page be about your own data.

### 3. Send the changes

Every change people make is a function in the second half of `lib/store.ts`. It shows the change at once and returns a function that undoes it. Have each send what it changed to your API too. The top of the file has an example to copy, and `KEEPS`, which stops the browser from keeping the changes as well.

**Sign-in.** The forms in `app/(auth)` accept anything, and its `layout.tsx` says so. Send them to your provider, and have it set the cookie that `loadState()` looks for. "Sign out", in `components/app/shell.tsx`, only leads to the sign-in page: have it end the session first. Who may see what is for your API to check, on every request.

**What else is for show.** Changing the password, two-step codes, the devices and a new card for a lost one say that they are done, and nothing is behind them yet. They are in `components/app/settings/security-section.tsx` and `components/app/cards/card-controls.tsx`. The alerts in Settings are kept, and nothing sends them. A bill that pays itself is for your API to pay.

**A model for Ask Halcyon.** `lib/assistant` answers by matching words. To use a language model, have `ask()` in `lib/assistant/chat.ts` call it in place of `answer()`, and write what it says as it arrives. The line under the box, in `components/app/assistant/assistant.tsx`, says that nothing is sent. Give the model the figures from `lib/finance` as tools rather than the transactions, and the numbers stay right.

## Check it

```bash
pnpm lint        # ESLint, as a new Next.js app sets it up
pnpm typecheck
pnpm test        # the arithmetic, and the assistant's answers
pnpm test:e2e    # the app in Chromium, WebKit and on a phone
```

The first time, `pnpm exec playwright install chromium webkit`. If you use npm instead, write `npm run` for `pnpm`, and delete `pnpm-lock.yaml`, `pnpm-workspace.yaml` and the `packageManager` line in `package.json`.

## Put it online

Any host for Next.js takes it as it is. Until it has to know who is signed in, it also runs as plain files, on a static host that answers `/accounts` with `accounts.html`, as Cloudflare, Netlify and GitHub Pages do:

```bash
STATIC_EXPORT=1 pnpm build   # writes out/
```

When it is in a folder of a site, as a project is on GitHub Pages, say which: `BASE_PATH=/my-dashboard`.

## Good to know

- Amara, the companies, the funds and the prices are made up. The sample data and the totals on every page come from the same 508 transactions, and the unit tests hold them to it.
- For Amara it is always December 9, 2026. Once you start with nothing it is the day it is, and the bills that pay themselves are paid as the days go by.
- Nothing here moves money or gives advice. Before you put real accounts behind it, read up on what your country asks of people who do.
