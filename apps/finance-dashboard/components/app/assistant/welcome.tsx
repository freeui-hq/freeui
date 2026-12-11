"use client"

import { CalendarClock, Gauge, PiggyBank, ShoppingBag, TrendingUp, Utensils } from "lucide-react"

import { FirstAccount } from "@/components/app/first-account"
import { Horizon } from "@/components/app/horizon"
import { starters } from "@/lib/assistant/answer"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** One for each of the starters. */
const ICONS = [Utensils, Gauge, CalendarClock, ShoppingBag, PiggyBank, TrendingUp]

/** In a window that is not tall, as many as there is room for above the box they are typed in. */
const FEWER = "max-sm:[@media(height<52rem)]:nth-[n+4]:hidden sm:[@media(height<46rem)]:nth-[n+5]:hidden"

/** What can be asked, before anything has been. */
export function Welcome({ onAsk, className }: { onAsk: (question: string) => void; className?: string }) {
  const state = useAppState()
  if (!state.accounts.length) {
    return (
      <FirstAccount
        title="Nothing to ask about yet"
        description="Once there is an account, ask what you have spent, what is due, or whether you can afford something."
        className={className}
      />
    )
  }

  return (
    <Horizon className={cn("rounded-3xl", className)}>
      <div className="p-3 pt-10 sm:p-6 sm:pt-24">
        <h2 className="px-3 text-xl font-semibold tracking-tight sm:px-2 sm:text-3xl">What would you like to know?</h2>
        <ul className="mt-3 grid gap-2 sm:mt-5 sm:grid-cols-2">
          {starters(state).map((question, i) => {
            const Icon = ICONS[i]
            return (
              <li key={question} className={FEWER}>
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
