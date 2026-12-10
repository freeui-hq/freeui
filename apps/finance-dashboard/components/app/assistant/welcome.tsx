"use client"

import { CalendarClock, Gauge, PiggyBank, ShoppingBag, TrendingUp, Utensils } from "lucide-react"

import { FirstAccount } from "@/components/app/first-account"
import { Horizon } from "@/components/app/horizon"
import { starters } from "@/lib/assistant/answer"
import { useAppState } from "@/lib/store"

/** One for each of the starters. */
const ICONS = [Utensils, Gauge, CalendarClock, ShoppingBag, PiggyBank, TrendingUp]

/** What can be asked, before anything has been. */
export function Welcome({ onAsk }: { onAsk: (question: string) => void }) {
  const state = useAppState()
  if (!state.accounts.length) {
    return (
      <FirstAccount
        title="Nothing to ask about yet"
        description="Once there is an account, ask what you have spent, what is due, or whether you can afford something."
        className="min-h-full"
      />
    )
  }

  return (
    <Horizon className="min-h-full rounded-3xl">
      <div className="p-4 pt-16 sm:p-6 sm:pt-24">
        <h2 className="px-2 text-xl font-semibold tracking-tight sm:text-3xl">What would you like to know?</h2>
        <ul className="mt-4 grid gap-2 sm:mt-5 sm:grid-cols-2">
          {starters(state).map((question, i) => {
            const Icon = ICONS[i]
            return (
              <li key={question}>
                <button
                  type="button"
                  onClick={() => onAsk(question)}
                  className="flex w-full items-center gap-3 rounded-xl border bg-card px-4 py-2.5 text-start text-sm transition-colors outline-none hover:border-ring/50 hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/60 sm:py-3"
                >
                  <Icon aria-hidden strokeWidth={1.75} className="size-4 shrink-0 text-primary" />
                  {question}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </Horizon>
  )
}
