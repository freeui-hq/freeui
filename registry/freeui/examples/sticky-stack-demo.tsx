"use client"

import * as React from "react"

import { StickyStack } from "@/registry/freeui/ui/sticky-stack"

const weeks = [
  {
    week: "Week 1",
    title: "Write the brief",
    body: "One page with the goal, the audience and the launch date. Every part gets an owner.",
  },
  {
    week: "Week 2",
    title: "Build the timeline",
    body: "Every task goes on one shared plan with a start, an end and a name next to it.",
  },
  {
    week: "Week 3",
    title: "Rehearse",
    body: "Run the whole launch on a staging site, time each step and fix what broke.",
  },
  {
    week: "Week 4",
    title: "Launch",
    body: "Check in at 9:00, announce at 10:00 and watch sign-ups for the rest of the day.",
  },
]

export default function StickyStackDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Kite launch plan"
      className="bg-background focus-visible:ring-ring/50 relative h-[26rem] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <div className="px-5 pt-8 pb-6 sm:px-8">
        <p className="text-muted-foreground text-sm font-medium">The Kite launch plan</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-balance">
          Four weeks from brief to launch day
        </h3>
      </div>
      <StickyStack container={frame} top={20} className="px-5 sm:px-8">
        {weeks.map((step, index) => (
          <article
            key={step.week}
            className="bg-card text-card-foreground flex min-h-48 flex-col rounded-2xl border p-6 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"
          >
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-sm font-medium">{step.week}</p>
              <p className="text-muted-foreground font-mono text-xs">
                0{index + 1} / 0{weeks.length}
              </p>
            </div>
            <h4 className="mt-auto pt-8 text-lg font-semibold tracking-tight">{step.title}</h4>
            <p className="text-muted-foreground mt-1 text-sm text-pretty">{step.body}</p>
          </article>
        ))}
      </StickyStack>
      <p className="text-muted-foreground px-5 pt-10 pb-40 text-sm sm:px-8">
        The plan is a template in Kite. Copy it and change the dates.
      </p>
    </div>
  )
}
