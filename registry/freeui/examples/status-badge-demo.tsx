"use client"

import * as React from "react"

import { StatusBadge, type StatusTone } from "@/registry/freeui/ui/status-badge"

type Step = { status: string; tone: StatusTone; next: string; live?: boolean }

const STEPS: Step[] = [
  { status: "Draft", tone: "neutral", next: "Send to review" },
  { status: "In review", tone: "info", next: "Ask for changes", live: true },
  { status: "Changes requested", tone: "warning", next: "Approve" },
  { status: "Approved", tone: "success", next: "Start over" },
]

const REST: { title: string; status: string; tone: StatusTone }[] = [
  { title: "Pricing update email", status: "Published", tone: "success" },
  { title: "Spring event invitation", status: "Out of date", tone: "warning" },
  { title: "Thread about the beta", status: "Could not publish", tone: "danger" },
]

export default function StatusBadgeDemo() {
  const [at, setAt] = React.useState(1)
  const step = STEPS[at]!
  const row = "flex items-center justify-between gap-4 px-4 py-3"

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ul className="divide-y rounded-2xl border bg-card text-sm shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
        <li className={row}>
          <span className="truncate font-medium">Mobile app announcement</span>
          <StatusBadge tone={step.tone} live={step.live}>
            {step.status}
          </StatusBadge>
        </li>
        {REST.map(({ title, status, tone }) => (
          <li key={title} className={row}>
            <span className="truncate font-medium">{title}</span>
            <StatusBadge tone={tone}>{status}</StatusBadge>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setAt((at + 1) % STEPS.length)}
        className="h-9 self-start rounded-lg border bg-background px-3.5 text-sm font-medium shadow-xs outline-none transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {step.next}
      </button>
    </div>
  )
}
