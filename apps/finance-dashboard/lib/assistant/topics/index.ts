import type { Topic } from "../types"
import { bills, oneBill, subscriptions } from "./bills"
import { against, both, share, trend } from "./compare"
import { charge, listed, mentioned, pending, visits } from "./find"
import { pay } from "./pay"
import { afford, budgets, goals } from "./plans"
import { interest, kept } from "./saving"
import { biggest, places, spent, usual, where } from "./spending"
import { act, hello, help, thanks } from "./talk"
import { advice, balances, cards, investments, status, worth } from "./wealth"

/** Things said to be polite. A question after one still follows on from the question before it. */
export const SMALL_TALK: Topic[] = [thanks, hello, help]

/**
 * What the assistant can talk about. A question is about the first of these to hear it, so the ones
 * that listen for something particular come before the ones that listen for anything.
 */
export const TOPICS: Topic[] = [
  ...SMALL_TALK,
  act,
  advice,
  afford,
  cards,
  charge,
  pending,
  status,
  mentioned,
  goals,
  interest,
  share,
  subscriptions,
  oneBill,
  bills,
  investments,
  kept,
  budgets,
  pay,
  worth,
  balances,
  both,
  trend,
  against,
  places,
  where,
  biggest,
  visits,
  listed,
  usual,
  spent,
]
