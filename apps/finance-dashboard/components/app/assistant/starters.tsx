"use client"

import { CalendarClock, Gauge, PiggyBank, ShoppingBag, TrendingUp, Utensils } from "lucide-react"

import { starters } from "@/lib/assistant/answer"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** One for each of the starters. */
const ICONS = [Utensils, Gauge, CalendarClock, ShoppingBag, PiggyBank, TrendingUp]

/** On a small phone, as many as there is room for. */
const FEWER = "max-sm:[@media(height<44rem)]:nth-[n+5]:hidden"

/** What can be asked, before anything has been. */
export function Starters({ onAsk, className }: { onAsk: (question: string) => void; className?: string }) {
  return (
    <ul aria-label="Questions to start with" className={cn("grid gap-x-2 sm:grid-cols-2", className)}>
      {starters(useAppState()).map((question, i) => {
        const Icon = ICONS[i]
        return (
          <li key={question} className={FEWER}>
            <button
              type="button"
              onClick={() => onAsk(question)}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-4 text-start text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <Icon aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
              {question}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
