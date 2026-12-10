import { CalendarClock, PiggyBank, type LucideIcon } from "lucide-react"

import type { CommandPaletteItem } from "@/components/ui/command-palette"
import { CATEGORIES, categories } from "@/lib/categories"
import { dueBetween, running } from "@/lib/finance/bills"
import { addDays, firstDay } from "@/lib/finance/dates"
import { places } from "@/lib/finance/reports"
import { thisMonth } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"
import { anchor, billsPath, transactionsPath } from "@/lib/paths"

const icon = (Icon: LucideIcon) => <Icon strokeWidth={1.75} />

/** What search finds of the money itself: what it goes on and where, what is due, and what it is saved for. */
export function findable(state: State): CommandPaletteItem[] {
  const { since, today, transactions, goals } = state
  const due = dueBetween(state, firstDay(thisMonth(state)), addDays(today, 31)).filter(({ status }) => status !== "paid")
  return [
    ...CATEGORIES.map((category) => ({
      label: category,
      group: "Categories",
      href: anchor(transactionsPath({ category })),
      icon: icon(categories[category].icon),
      keywords: categories[category].aka,
    })),
    ...places(transactions, { from: since, to: today }).map(({ name, category }) => ({
      label: name,
      description: category,
      group: "Shops",
      href: anchor(transactionsPath({ name })),
      icon: icon(categories[category].icon),
    })),
    ...running(state)
      .filter(({ kind }) => kind === "bill" || kind === "subscription")
      .map(({ id, name, aka }) => {
        const next = due.find((bill) => bill.recurring.id === id)?.due
        return {
          label: name,
          description: next && `Due ${formatDate(next)}`,
          group: "Bills",
          href: anchor(next ? billsPath(next) : "/bills"),
          icon: icon(CalendarClock),
          keywords: aka,
        }
      }),
    ...goals.map(({ id, name, aka }) => ({
      label: name,
      group: "Goals",
      href: anchor(`/goals#${id}`),
      icon: icon(PiggyBank),
      keywords: aka,
    })),
  ]
}
