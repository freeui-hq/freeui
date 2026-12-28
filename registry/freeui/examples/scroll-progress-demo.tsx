"use client"

import * as React from "react"

import { ScrollProgress } from "@/registry/freeui/ui/scroll-progress"

const sections = [
  {
    title: "Week one: write the brief",
    body: "The brief fits on one page. It names the goal, the audience and the launch date, and it lists who owns each part. A task with no owner by Friday does not ship.",
  },
  {
    title: "Week two: build the timeline",
    body: "Every task goes on one shared timeline with a start and an end. When the launch date moves, every task after it moves too, so nobody keeps a private copy of the plan.",
  },
  {
    title: "Week three: rehearse",
    body: "On Wednesday the team runs the whole launch on a staging site. We time each step, write down what broke and fix it before Thursday.",
  },
  {
    title: "Week four: launch day",
    body: "Launch day starts at 9:00 with a short check-in. The announcement goes out at 10:00, and the team watches sign-ups and support replies for the rest of the day.",
  },
]

export default function ScrollProgressDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Article: How we plan a launch in four weeks"
      className="bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 text-card-foreground focus-visible:ring-ring/50 relative h-[26rem] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <ScrollProgress container={frame} />
      <article className="px-6 py-8 sm:px-10">
        <p className="text-muted-foreground text-sm">Kite journal · 4 min read</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-balance">
          How we plan a launch in four weeks
        </h3>
        <div className="mt-4 flex items-center gap-3">
          {/* The photo sits above the initials, so a missing photo leaves the initials. */}
          <span className="bg-muted text-muted-foreground relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full text-xs font-semibold">
            HK
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: 'url("/images/people/hana-kim.webp")' }}
            />
          </span>
          <div className="text-sm">
            <p className="font-medium">Hana Kim</p>
            <p className="text-muted-foreground">Head of launches</p>
          </div>
        </div>
        <div className="from-primary/30 via-accent to-muted relative mt-6 aspect-[2/1] overflow-hidden rounded-xl bg-linear-to-br">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url("/images/covers/index-cards.webp")' }}
          />
        </div>
        <p className="mt-6 leading-7 text-pretty">
          Every launch at Kite runs on the same four-week plan. It keeps the work visible, gives
          every task one owner and leaves the last week free for a rehearsal.
        </p>
        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h4 className="font-semibold">{section.title}</h4>
            <p className="text-muted-foreground mt-2 leading-7 text-pretty">{section.body}</p>
          </section>
        ))}
        <p className="text-muted-foreground mt-8 border-t pt-6 text-sm">
          The plan is a template in Kite. Copy it, change the dates and start with the brief.
        </p>
      </article>
    </div>
  )
}
