import { BASE_PATH } from "@/lib/config"
import type { State } from "@/lib/finance/types"

import { accounts, recurring, SINCE, TODAY, transactions } from "./ledger"
import { holdings, prices, securities } from "./market"

/** What the app starts with. Goals are pots inside the savings account, so together they never hold more than it does. */
export const sample: State = {
  today: TODAY,
  since: SINCE,
  accounts,
  transactions,
  recurring,
  // Last month, Black Friday and flights home took shopping and travel past theirs.
  limits: {
    Housing: 2150,
    Groceries: 650,
    Dining: 380,
    Transport: 175,
    Shopping: 400,
    Travel: 450,
    Bills: 350,
    Health: 150,
    Subscriptions: 30,
  },
  goals: [
    { id: "rainy-day", name: "Rainy day fund", aka: ["emergency", "emergency fund"], target: 15000, saved: 12400, monthly: 250, note: "Six months of rent and bills." },
    { id: "lisbon", name: "Two weeks in Lisbon", target: 4200, saved: 2730, monthly: 300, by: "2027-05" },
    { id: "bike", name: "A bike for the commute", target: 1800, saved: 1150, monthly: 150, by: "2027-04" },
    {
      id: "home",
      name: "A place of our own",
      aka: ["a house", "a home", "the home", "our home", "house deposit", "down payment", "buy a place", "buy a flat", "buy an apartment"],
      target: 24000,
      saved: 8600,
      monthly: 500,
      note: "Ten percent of something small, near the water.",
    },
  ],
  cards: [
    { id: "credit", name: "Halcyon Credit", last4: "4821", holder: "Amara Mensah", expires: "03/28", kind: "credit", account: "card", frozen: false, monthlyLimit: 3000, online: true, contactless: true, abroad: true },
    { id: "debit", name: "Halcyon Debit", last4: "7730", holder: "Amara Mensah", expires: "08/29", kind: "debit", account: "checking", frozen: true, monthlyLimit: 3000, online: true, contactless: true, abroad: false },
  ],
  securities,
  holdings,
  prices,
  read: [],
  profile: { name: "Amara Mensah", email: "amara.mensah@example.com", image: `${BASE_PATH}/people/amara-mensah.webp` },
  preferences: { alerts: { large: true, bills: true, budgets: true, weekly: false }, twoStep: false },
  devices: [
    { id: "here", name: "This browser", lastUsed: TODAY, current: true },
    { id: "phone", name: "Your phone", lastUsed: "2026-12-08" },
    { id: "work", name: "Work laptop", lastUsed: "2026-12-04" },
  ],
}
