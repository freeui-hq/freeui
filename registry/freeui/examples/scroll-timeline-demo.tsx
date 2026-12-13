"use client"

import * as React from "react"

import { ScrollTimeline } from "@/registry/freeui/ui/scroll-timeline"

const steps = [
  {
    label: "Monday",
    title: "Brief signed off",
    body: "Goal, audience and launch date agreed with every owner.",
  },
  {
    label: "Tuesday",
    title: "Timeline built",
    body: "Forty tasks on one plan, each with a start, an end and a name.",
  },
  {
    label: "Wednesday",
    title: "Rehearsal",
    body: "The whole launch runs on staging. Two steps broke and were fixed.",
  },
  {
    label: "Thursday, 10:00",
    title: "Launch",
    body: "The announcement goes out and the team watches sign-ups.",
  },
  {
    label: "Friday",
    title: "Review",
    body: "What went well, what slipped and what changes next time.",
  },
]

export default function ScrollTimelineDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Launch week"
      className="bg-background focus-visible:ring-ring/50 relative h-[26rem] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <div className="px-6 pt-8 pb-8 sm:px-10">
        <p className="text-muted-foreground text-sm font-medium">Launch week</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-balance">
          Five days from sign-off to review
        </h3>
        <p className="text-muted-foreground mt-1 text-sm">Scroll inside the frame.</p>
      </div>
      <ScrollTimeline container={frame} steps={steps} className="px-6 pb-48 sm:px-10" />
    </div>
  )
}
