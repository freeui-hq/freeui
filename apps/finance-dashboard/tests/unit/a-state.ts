import type { State } from "@/lib/finance/types"

/** A state with nothing in it but what a test is about. */
export const aState = (some: Partial<State> = {}): State => ({
  today: "2026-12-09",
  since: "2026-10-01",
  accounts: [],
  transactions: [],
  recurring: [],
  limits: {},
  goals: [],
  cards: [],
  securities: [],
  holdings: [],
  prices: { days: [], closes: {} },
  read: [],
  profile: { name: "Nina Petrova", email: "nina@example.com" },
  preferences: { alerts: { large: true, bills: true, budgets: true, weekly: false }, twoStep: false },
  devices: [],
  ...some,
})
