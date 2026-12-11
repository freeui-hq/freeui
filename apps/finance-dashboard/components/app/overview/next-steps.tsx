"use client"

import Link from "next/link"
import { Banknote, CalendarClock, ChevronRight, Gauge, PiggyBank, ReceiptText, type LucideIcon } from "lucide-react"

import { Panel } from "@/components/app/panel"
import { openDialog, type OpenDialog } from "@/lib/dialogs"
import { stillToAdd, type Step } from "@/lib/finance/steps"
import { useAppState } from "@/lib/store"

/** What each step says, and the dialog or the page it is taken on. */
const STEPS: Record<Step, { icon: LucideIcon; title: string; body: string; to: OpenDialog | string }> = {
  pay: {
    icon: Banknote,
    title: "Add your pay",
    body: "When it comes, and how much.",
    to: { kind: "bill", bill: "income" },
  },
  bills: {
    icon: CalendarClock,
    title: "Add your bills",
    body: "Rent, power, music: whatever goes out every month.",
    to: { kind: "bill", bill: "bill" },
  },
  spending: {
    icon: ReceiptText,
    title: "Add what you spend",
    body: "One at a time, or all at once in a file from your bank.",
    to: "/transactions",
  },
  budget: { icon: Gauge, title: "Set limits", body: "What each category may spend in a month.", to: "/budgets" },
  goal: { icon: PiggyBank, title: "Make a goal", body: "Something to save for.", to: "/goals" },
}

const ROW =
  "group/step -mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-start transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"

/** What there is still to add, each with the way to do it, for someone who is beginning. Nothing left shows nothing. */
export function NextSteps() {
  const steps = stillToAdd(useAppState())
  if (!steps.length) return null
  return (
    <Panel
      title="What comes next"
      description={steps.length === 1 ? "One thing left." : "In any order. Each one fills in more of this page."}
    >
      <ul className="-mb-2 grid gap-x-10 @3xl:has-[>:nth-child(2)]:grid-cols-2">
        {steps.map((step) => {
          const { icon: Icon, title, body, to } = STEPS[step]
          const row = (
            <>
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground [li:first-child_&]:bg-primary [li:first-child_&]:text-primary-foreground"
              >
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-medium">{title}</span>
                <span className="block text-pretty text-muted-foreground">{body}</span>
              </span>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </>
          )
          return (
            <li key={step}>
              {typeof to === "string" ? (
                <Link href={to} className={ROW}>
                  {row}
                </Link>
              ) : (
                <button type="button" aria-haspopup="dialog" onClick={() => openDialog(to)} className={ROW}>
                  {row}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
