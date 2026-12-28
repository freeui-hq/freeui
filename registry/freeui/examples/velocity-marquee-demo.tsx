"use client"

import * as React from "react"

import { VelocityMarquee } from "@/registry/freeui/ui/velocity-marquee"

const words = ["Plan the brief", "Share the timeline", "Rehearse on staging", "Launch at 10:00"]

const notes = [
  "Every launch at Kite starts with a one-page brief: the goal, the audience, the date and who owns each part.",
  "The brief becomes a shared timeline. When the launch date moves, every task after it moves too.",
  "In the third week the team rehearses the whole launch on a staging site and fixes what broke.",
  "On launch day the announcement goes out at 10:00, and the team watches sign-ups and support replies.",
  "Afterwards, the plan is saved as a template, so the next launch starts from what worked.",
  "Most teams run their second launch in half the time of their first.",
]

function Row({ reverse }: { reverse?: boolean }) {
  return words.map((word, i) => (
    <span key={word} className="flex items-center gap-8 text-3xl font-semibold tracking-tight whitespace-nowrap sm:text-4xl">
      <span className={(i + (reverse ? 1 : 0)) % 2 ? "text-muted-foreground" : undefined}>{word}</span>
      <span aria-hidden className="bg-primary size-2 rounded-full" />
    </span>
  ))
}

export default function VelocityMarqueeDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Scroll to speed up the rows"
      className="bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 text-card-foreground focus-visible:ring-ring/50 relative h-[22rem] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <p className="text-muted-foreground px-6 pt-8 pb-6 text-center text-sm">
        Scroll inside this box. The rows speed up, and run backwards when you scroll up fast.
      </p>
      {/* The rows stick while the notes scroll past, so they stay in view the whole way. */}
      <div className="bg-card sticky top-0 z-10 flex flex-col gap-4 border-y py-6">
        <VelocityMarquee container={frame}>
          <Row />
        </VelocityMarquee>
        <VelocityMarquee container={frame} reverse speed={30}>
          <Row reverse />
        </VelocityMarquee>
      </div>
      <div className="text-muted-foreground space-y-6 px-6 py-8 text-sm leading-6 sm:px-10">
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </div>
  )
}
