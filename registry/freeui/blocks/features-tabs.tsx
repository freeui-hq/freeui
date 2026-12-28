import type * as React from "react"

import {
  AnimatedTabs,
  AnimatedTabsContent,
  AnimatedTabsList,
  AnimatedTabsTrigger,
} from "@/registry/freeui/ui/animated-tabs"

export type TabbedFeature = {
  value: string
  /** Short tab label, one word if you can. */
  label: string
  title: string
  description: string
  points: string[]
  /** What the feature looks like: a screenshot, a video or live UI. */
  visual?: React.ReactNode
}

export interface FeaturesTabsProps {
  title?: string
  description?: string
  features?: TabbedFeature[]
}

const tint = (shift: number) => ({
  background: `oklch(from var(--primary) 0.83 calc(c * 0.4) calc(h + ${shift}))`,
})

const FACES: Record<string, string> = {
  AM: "/images/people/amara-mensah.webp",
  JT: "/images/people/jonas-tamm.webp",
  RS: "/images/people/rhea-sato.webp",
  KL: "/images/people/kofi-larbi.webp",
  ID: "/images/people/ines-duarte.webp",
}

function Avatar({ initials, shift = 0 }: { initials: string; shift?: number }) {
  const face = FACES[initials]
  return (
    <span
      className="relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-full text-[0.625rem] font-semibold text-black/80"
      style={tint(shift)}
    >
      {initials}
      {face ? <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${face}")` }} /> : null}
    </span>
  )
}

function Check({ done }: { done: boolean }) {
  return done ? (
    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
      <svg viewBox="0 0 16 16" fill="none" className="size-3">
        <path d="m4 8.5 2.5 2.5L12 5.5" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  ) : (
    <span className="size-4 shrink-0 rounded-full border border-dashed border-muted-foreground/50" />
  )
}

function PlanVisual() {
  const tasks = [
    { name: "Final copy review", owner: "AM", done: true },
    { name: "Pricing page goes live", owner: "JT", shift: 60, done: true },
    { name: "Press kit", owner: "RS", shift: -60, done: true },
    { name: "QA pass on mobile", owner: "KL", shift: 120, done: false },
    { name: "Send the announcement", owner: "AM", done: false },
  ]
  return (
    <div className="w-full max-w-sm rounded-2xl border bg-background p-4 shadow-sm">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">Spring release</span>
        <span className="text-muted-foreground">3 of 5 done</span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-muted">
        <div className="h-full w-3/5 rounded-full bg-primary" />
      </div>
      <ul className="mt-4 flex flex-col gap-1 text-sm">
        {tasks.map((task) => (
          <li key={task.name} className="flex items-center gap-3 rounded-lg px-2 py-2">
            <Check done={task.done} />
            <span className={task.done ? "flex-1 text-muted-foreground line-through" : "flex-1"}>{task.name}</span>
            <Avatar initials={task.owner} shift={task.shift} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function AlignVisual() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-2xl border bg-background p-4 shadow-sm text-sm">
      <div className="flex items-center justify-between">
        <span className="font-medium">Launch copy</span>
        <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">Resolved</span>
      </div>
      <div className="flex gap-3">
        <Avatar initials="AM" />
        <p className="rounded-2xl rounded-tl-md bg-muted px-3 py-2">
          Headline is final. <span className="font-medium text-primary">@Ines</span> can you check the FAQ?
        </p>
      </div>
      <div className="flex gap-3">
        <Avatar initials="ID" shift={90} />
        <p className="rounded-2xl rounded-tl-md bg-muted px-3 py-2">On it. Two answers changed, the rest is good.</p>
      </div>
      <div className="flex items-center gap-2 pl-9 text-xs text-muted-foreground">
        <Check done />
        Marked done by Ines
      </div>
    </div>
  )
}

function AnnounceVisual() {
  return (
    <div className="w-full max-w-sm rounded-2xl border bg-background p-4 shadow-sm text-sm">
      <div className="flex flex-col gap-2 border-b pb-3">
        <div className="flex gap-2">
          <span className="w-14 shrink-0 text-muted-foreground">To</span>
          <span>All customers (4,120)</span>
        </div>
        <div className="flex gap-2">
          <span className="w-14 shrink-0 text-muted-foreground">Subject</span>
          <span className="font-medium">Plan every launch on one timeline</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 py-4">
        <span className="h-2 w-11/12 rounded-full bg-muted" />
        <span className="h-2 w-full rounded-full bg-muted" />
        <span className="h-2 w-4/5 rounded-full bg-muted" />
        <span className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <div className="flex justify-end gap-2">
        <span className="inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium">Schedule</span>
        <span className="inline-flex h-8 items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-3 text-xs font-medium text-primary-foreground">
          Publish
        </span>
      </div>
    </div>
  )
}

function MeasureVisual() {
  const days = [
    { day: "M", value: 32 },
    { day: "T", value: 38 },
    { day: "W", value: 35 },
    { day: "T", value: 74, launch: true },
    { day: "F", value: 88, launch: true },
    { day: "S", value: 61, launch: true },
    { day: "S", value: 57, launch: true },
  ]
  return (
    <div className="w-full max-w-sm rounded-2xl border bg-background p-4 shadow-sm text-sm">
      <div className="flex items-center justify-between">
        <span className="font-medium">Sign-ups this week</span>
        <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">+38%</span>
      </div>
      {/* Bars sit directly in a fixed-height row, so their percentage heights resolve. */}
      <div className="mt-6 flex h-36 items-end gap-2">
        {days.map((entry, index) => (
          <div
            key={index}
            className={entry.launch ? "flex-1 rounded-md bg-primary" : "flex-1 rounded-md bg-muted"}
            style={{ height: `${entry.value}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {days.map((entry, index) => (
          <span key={index} className="flex-1 text-center text-xs text-muted-foreground">
            {entry.day}
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Launch on Thursday. Bars in colour are after it.</p>
    </div>
  )
}

const FEATURES: TabbedFeature[] = [
  {
    value: "plan",
    label: "Plan",
    title: "A checklist that knows the date",
    description: "Start from a launch template. Every task gets an owner and a due date, and moves when the launch date does.",
    points: ["Templates for releases, pricing changes and events", "Dependencies, so nothing starts too early", "Progress everyone can read at a glance"],
    visual: <PlanVisual />,
  },
  {
    value: "align",
    label: "Align",
    title: "Decisions next to the work",
    description: "Comments, reviews and approvals live on the task they are about, so nobody digs through chat to find what was agreed.",
    points: ["Mention people and they get the task, not a thread", "Approvals with a clear owner", "Slack and email notifications you can tune"],
    visual: <AlignVisual />,
  },
  {
    value: "announce",
    label: "Announce",
    title: "The announcement writes itself",
    description: "Kite drafts the changelog, the customer email and the launch page from what actually shipped. You edit, then publish.",
    points: ["Drafts from completed tasks", "Schedule for the minute you launch", "One page customers can follow"],
    visual: <AnnounceVisual />,
  },
  {
    value: "measure",
    label: "Measure",
    title: "See what the launch did",
    description: "Connect analytics once and every launch gets a before and after: sign-ups, activation and the pages people read.",
    points: ["Before and after for every launch", "Shared with the whole team automatically", "Notes for next time, kept with the launch"],
    visual: <MeasureVisual />,
  },
]

/**
 * Features explained one at a time: a row of tabs, and for each a title, a few points and a
 * picture of the feature.
 */
export function FeaturesTabs({
  title = "From plan to announcement in one place",
  description = "Each part of a launch has its own home in Kite, and they all share the same date.",
  features = FEATURES,
}: FeaturesTabsProps) {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>
        </div>

        <AnimatedTabs defaultValue={features[0]?.value} className="mt-12 items-center">
          <AnimatedTabsList aria-label="Features" className="max-w-full overflow-x-auto">
            {features.map((feature) => (
              <AnimatedTabsTrigger key={feature.value} value={feature.value}>
                {feature.label}
              </AnimatedTabsTrigger>
            ))}
          </AnimatedTabsList>
          {features.map((feature) => (
            <AnimatedTabsContent key={feature.value} value={feature.value} className="w-full">
              <div className="grid items-center gap-10 rounded-3xl border bg-muted/30 p-6 sm:p-10 lg:grid-cols-2">
                <div>
                  <h3 className="text-2xl font-medium tracking-tight text-balance">{feature.title}</h3>
                  <p className="mt-3 text-pretty text-muted-foreground">{feature.description}</p>
                  <ul className="mt-6 flex flex-col gap-3 text-sm">
                    {feature.points.map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden
                          className="mt-0.5 size-4 shrink-0 text-primary"
                        >
                          <path d="m3.5 8.5 3 3 6-7" />
                        </svg>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                {feature.visual ? (
                  <div aria-hidden className="flex justify-center lg:justify-end">
                    {feature.visual}
                  </div>
                ) : null}
              </div>
            </AnimatedTabsContent>
          ))}
        </AnimatedTabs>
      </div>
    </section>
  )
}
