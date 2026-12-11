"use client"

import { CalendarClock, Gauge, Landmark } from "lucide-react"

import { FirstAccount } from "@/components/app/first-account"

/** What the overview will have on it. */
const TO_COME = [
  { icon: Landmark, title: "What you have", body: "Every account and card, and what they come to." },
  { icon: CalendarClock, title: "What is coming", body: "Pay and bills, before they are due." },
  { icon: Gauge, title: "What is left", body: "What you can spend today, and still keep to your budget." },
]

/** The overview before there is anything to look over. */
export function Beginning() {
  return (
    <FirstAccount
      title="Start with one account"
      description="Add an account, and what you have and owe shows here. Your pay, your bills and what you spend can follow."
      // As tall as the window has room for, up to a point.
      className="min-h-[min(calc(100dvh-11rem-var(--tab-bar)),52rem)]"
    >
      <ul className="grid gap-x-10 gap-y-5 border-t p-6 text-sm sm:px-9 sm:py-7 @3xl/overview:grid-cols-3">
        {TO_COME.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-3">
            <Icon aria-hidden strokeWidth={1.75} className="size-5 shrink-0 text-accent-foreground" />
            <div>
              <p className="font-medium">{title}</p>
              <p className="mt-0.5 text-pretty text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </FirstAccount>
  )
}
