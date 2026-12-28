"use client"

import * as React from "react"
import { motion, useMotionValue, useReducedMotion, type Variants } from "motion/react"

import { cn } from "@/lib/utils"

export type ScrollStoryStep = {
  id: string
  title: string
  description: string
  /** What the step looks like: a screenshot, a short muted video or drawn UI. */
  visual: React.ReactNode
}

export interface ScrollStoryProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  steps?: ScrollStoryStep[]
}

const EASE = [0.22, 1, 0.36, 1] as const

const shown = { opacity: 1, scale: 1, filter: "blur(0px)" }
const hidden = { opacity: 0, scale: 0.96, filter: "blur(8px)" }

const crossfade: Variants = {
  hidden: { ...hidden, transition: { duration: 0.35, ease: EASE } },
  shown: { ...shown, transition: { duration: 0.6, ease: EASE } },
}

// Reduced motion keeps the same frames, so the static HTML matches either way, and changes only
// the transition: the opacity fades while scale and blur jump, and a visual on its way out takes
// its scale and blur back only once it has faded.
const fade: Variants = {
  hidden: { ...hidden, transition: { duration: 0.25, scale: { duration: 0, delay: 0.25 }, filter: { duration: 0, delay: 0.25 } } },
  shown: { ...shown, transition: { duration: 0.25, scale: { duration: 0 }, filter: { duration: 0 } } },
}

// The root reaches from far above the page down to the middle of the viewport. A step is inside it
// once its top has passed the middle, so the last step inside is the one being read, and the share
// of the list inside is how far through the story the reader is. The root is the document's own
// viewport, also in a same-origin frame, where leaving it out would mean the top page's window.
const ABOVE_THE_MIDDLE = "100000px 0px -50% 0px"
const PROGRESS = Array.from({ length: 1001 }, (_, i) => i / 1000)

const card = "w-full max-w-sm rounded-2xl border bg-card p-5 text-sm text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"

function Check() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3">
      <path
        d="m4 8.5 2.5 2.5L12 5.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const TASKS = [
  { name: "Copy", start: 0, end: 30, fill: "bg-primary" },
  { name: "Design", start: 12, end: 46, fill: "bg-primary" },
  { name: "Pricing page", start: 34, end: 64, fill: "bg-primary/60" },
  { name: "QA", start: 54, end: 78, fill: "bg-primary/25" },
  { name: "Announcement", start: 66, end: 82, fill: "bg-primary/25" },
]

// Four weeks from April 21. Launch day, May 14, is 23 days in.
const LAUNCH_AT = "82%"

function TimelineVisual() {
  return (
    <div
      role="img"
      aria-label="Timeline of the spring release: copy and design are done, the pricing page is under way, and QA and the announcement lead up to launch day on May 14."
      className={card}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">Spring release</span>
        <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs font-medium">
          Launch May 14
        </span>
      </div>
      <div className="mt-5 flex gap-3 text-xs">
        <div className="text-muted-foreground flex w-22 shrink-0 flex-col gap-2 pt-6">
          {TASKS.map((task) => (
            <span key={task.name} className="flex h-5 items-center truncate">
              {task.name}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="text-muted-foreground flex h-4 text-[0.625rem]">
            {["Apr 21", "Apr 28", "May 5", "May 12"].map((week) => (
              <span key={week} className="flex-1 truncate">
                {week}
              </span>
            ))}
          </div>
          <div className="relative mt-2 flex flex-col gap-2">
            {[25, 50, 75].map((at) => (
              <span
                key={at}
                className="absolute -inset-y-1 border-l border-dashed"
                style={{ left: `${at}%` }}
              />
            ))}
            <span className="bg-primary absolute -inset-y-1 w-px" style={{ left: LAUNCH_AT }}>
              <span className="bg-primary absolute -top-1 -left-[3px] size-[7px] rounded-full" />
            </span>
            {TASKS.map((task) => (
              <div key={task.name} className="relative h-5">
                <span
                  className={cn("absolute inset-y-0.5 rounded-full", task.fill)}
                  style={{ left: `${task.start}%`, width: `${task.end - task.start}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const OWNERS = [
  {
    task: "Final screenshots",
    name: "Hana Kim",
    photo: "/images/people/hana-kim.webp",
    ready: true,
  },
  {
    task: "Pricing page",
    name: "Mateo Ruiz",
    photo: "/images/people/mateo-ruiz.webp",
    ready: true,
  },
  {
    task: "Press briefing",
    name: "Nina Petrova",
    photo: "/images/people/nina-petrova.webp",
    ready: true,
  },
  {
    task: "Support replies",
    name: "Yusuf Demir",
    photo: "/images/people/yusuf-demir.webp",
    ready: false,
  },
  {
    task: "Legal review",
    name: "Freya Holm",
    photo: "/images/people/freya-holm.webp",
    ready: false,
  },
]

function ChecklistVisual() {
  const ready = OWNERS.filter((owner) => owner.ready).length
  return (
    <div
      role="img"
      aria-label={`Launch checklist with an owner on every task: ${ready} of ${OWNERS.length} are ready.`}
      className={card}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">Launch checklist</span>
        <span className="text-muted-foreground">
          {ready} of {OWNERS.length} ready
        </span>
      </div>
      <div className="bg-muted mt-3 h-1.5 rounded-full">
        <div
          className="bg-primary h-full rounded-full"
          style={{ width: `${(ready / OWNERS.length) * 100}%` }}
        />
      </div>
      <ul className="mt-3 flex flex-col">
        {OWNERS.map((owner) => (
          <li key={owner.task} className="flex items-center gap-3 border-b py-2 last:border-b-0">
            {owner.ready ? (
              <span className="bg-primary text-primary-foreground grid size-4 shrink-0 place-items-center rounded-full">
                <Check />
              </span>
            ) : (
              <span className="border-muted-foreground/60 size-4 shrink-0 rounded-full border border-dashed" />
            )}
            <span className={cn("min-w-0 flex-1 truncate", owner.ready && "text-muted-foreground")}>
              {owner.task}
            </span>
            {/* The photo sits above the initials, so a missing photo leaves the initials. */}
            <span className="bg-muted text-muted-foreground relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-full text-[0.625rem] font-semibold">
              {owner.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
              <span
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url("${owner.photo}")` }}
              />
            </span>
            <span className="text-muted-foreground w-12 shrink-0 text-xs">
              {owner.name.split(" ")[0]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AnnouncementVisual() {
  return (
    <div
      role="img"
      aria-label="Draft announcement, The spring release is here, going out by email, changelog and in-app note on May 14 at 9:00."
      className={card}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">Announcement</span>
        <span className="bg-accent text-accent-foreground rounded-full px-2 py-0.5 text-xs font-medium">
          Draft
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {["Email", "Changelog", "In-app"].map((channel) => (
          <span
            key={channel}
            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs"
          >
            <span className="text-primary">
              <Check />
            </span>
            {channel}
          </span>
        ))}
      </div>
      <div className="bg-muted/60 mt-4 rounded-xl p-3">
        <p className="font-medium">The spring release is here</p>
        <p className="text-muted-foreground mt-1 text-xs text-pretty">
          Offline mode, shared boards and a faster editor, live today on every plan.
        </p>
        <div className="mt-3 flex flex-col gap-1.5">
          <span className="bg-foreground/10 h-1.5 w-full rounded-full" />
          <span className="bg-foreground/10 h-1.5 w-5/6 rounded-full" />
          <span className="bg-foreground/10 h-1.5 w-2/3 rounded-full" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-xs">Goes out May 14, 9:00</span>
        <span className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground inline-flex h-7 items-center rounded-full px-3 text-xs font-medium">
          Schedule
        </span>
      </div>
    </div>
  )
}

// Daily sign-ups from May 7 to May 21. The week before launch adds up to 930, launch week to 1,284.
const SIGNUPS = [128, 136, 124, 141, 133, 130, 138, 176, 214, 198, 181, 172, 169, 174, 171]
const CHART = { width: 280, height: 96, low: 100, high: 230 }
const line = SIGNUPS.map((value, day) => {
  const x = (day / (SIGNUPS.length - 1)) * CHART.width
  const y = ((CHART.high - value) / (CHART.high - CHART.low)) * CHART.height
  return `${day ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`
}).join(" ")
const LAUNCH_X = CHART.width / 2

function ChartVisual() {
  // Each copy of the chart needs its own gradient id.
  const gradient = React.useId()
  return (
    <div
      role="img"
      aria-label="Chart of daily sign-ups: about 130 a day before launch and about 180 after it, up 38 percent on the week."
      className={card}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-muted-foreground">Sign-ups, launch week</span>
          <span className="mt-1 text-2xl font-medium tracking-tight tabular-nums">1,284</span>
        </div>
        <span className="bg-accent text-accent-foreground rounded-full px-2 py-0.5 text-xs font-medium">
          +38%
        </span>
      </div>
      <svg
        viewBox={`0 -14 ${CHART.width} ${CHART.height + 14}`}
        className="text-primary mt-4 h-auto w-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity={0.24} />
            <stop offset="1" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path
          d={`${line} L${CHART.width} ${CHART.height} L0 ${CHART.height} Z`}
          fill={`url(#${gradient})`}
        />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1={LAUNCH_X}
          x2={LAUNCH_X}
          y1={-4}
          y2={CHART.height}
          stroke="currentColor"
          strokeDasharray="3 3"
          strokeOpacity={0.6}
        />
        <text x={LAUNCH_X + 5} y={-5} fontSize={10} className="fill-muted-foreground">
          Launch
        </text>
      </svg>
      <div className="text-muted-foreground mt-2 flex justify-between text-xs">
        <span>May 7</span>
        <span>May 14</span>
        <span>May 21</span>
      </div>
    </div>
  )
}

const STEPS: ScrollStoryStep[] = [
  {
    id: "plan",
    title: "Plan on one timeline",
    description:
      "Start from a launch template. Every task lands on a shared timeline with an owner and a date, and moves when the launch date does.",
    visual: <TimelineVisual />,
  },
  {
    id: "align",
    title: "Agree on who owns what",
    description:
      "Each owner marks their part ready, so the whole team can see what is done and what still needs work, without a status meeting.",
    visual: <ChecklistVisual />,
  },
  {
    id: "announce",
    title: "Write the announcement once",
    description:
      "Kite drafts the email, the changelog entry and the in-app note from the tasks you finished. Edit the draft, then schedule it for launch morning.",
    visual: <AnnouncementVisual />,
  },
  {
    id: "measure",
    title: "See what the launch did",
    description:
      "Connect your analytics once. Every launch gets a before and after, so you know what worked and what to change next time.",
    visual: <ChartVisual />,
  },
]

/**
 * The steps of a feature story pass by on one side as the page scrolls, while a pinned picture
 * beside them changes to match the step at the middle of the screen. Phones get one column, with
 * each picture above its step.
 */
export function ScrollStory({
  title = "How a launch comes together in Kite",
  description = "Four steps and one shared date. Follow a release from the first plan to the numbers after launch day.",
  steps = STEPS,
  className,
  ...props
}: ScrollStoryProps) {
  const headingId = React.useId()
  const list = React.useRef<HTMLOListElement>(null)
  const [reading, setReading] = React.useState(0)
  const progress = useMotionValue(0)
  const reduce = useReducedMotion()
  const active = Math.min(reading, steps.length - 1)
  const ids = steps.map((step) => step.id).join("\n")

  React.useEffect(() => {
    const element = list.current
    if (!element) return
    const items = Array.from(element.children)
    const passed = items.map(() => false)
    const stepObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) passed[items.indexOf(entry.target)] = entry.isIntersecting
        setReading(Math.max(0, passed.lastIndexOf(true)))
      },
      { root: document, rootMargin: ABOVE_THE_MIDDLE }
    )
    const progressObserver = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1]
        if (latest) progress.set(latest.intersectionRatio)
      },
      { root: document, rootMargin: ABOVE_THE_MIDDLE, threshold: PROGRESS }
    )
    items.forEach((item) => stepObserver.observe(item))
    progressObserver.observe(element)
    return () => {
      stepObserver.disconnect()
      progressObserver.disconnect()
    }
  }, [ids, progress])

  return (
    <section
      data-slot="scroll-story"
      aria-labelledby={headingId}
      className={cn("py-24", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2
            id={headingId}
            className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl"
          >
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground mt-4 text-lg text-pretty">{description}</p>
          ) : null}
        </div>

        {/* Each step is as tall as the pinned stage, so the stage pins as the first step reaches
            the middle of the screen and lets go as the last one does. */}
        <div className="mt-12 grid gap-x-16 [--story-h:clamp(24rem,64svh,34rem)] lg:mt-16 lg:grid-cols-2">
          <div className="relative">
            <div
              aria-hidden
              className="bg-border absolute inset-y-0 left-0 hidden w-0.5 rounded-full lg:block"
            >
              <motion.div
                className="bg-primary size-full origin-top rounded-full"
                style={{ scaleY: progress }}
              />
            </div>
            <ol ref={list} className="flex flex-col gap-16 lg:gap-0">
              {steps.map((step, index) => (
                <li
                  key={step.id}
                  data-state={index === active ? "active" : "inactive"}
                  className="flex flex-col gap-6 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-(--story-h) lg:justify-center lg:pl-12 lg:data-[state=inactive]:opacity-40"
                >
                  <div>
                    <span aria-hidden className="text-primary block font-mono text-sm tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2 text-2xl font-medium tracking-tight text-balance">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground mt-3 text-pretty sm:text-lg">
                      {step.description}
                    </p>
                  </div>
                  {/* Phones show the picture above its step. Wide screens show the pinned copy
                      instead and keep this one for screen readers. */}
                  <div className="bg-muted/40 order-first grid place-items-center rounded-2xl border p-4 sm:p-8 lg:sr-only">
                    {step.visual}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div aria-hidden inert className="hidden lg:block">
            <div
              className="sticky h-(--story-h)"
              style={{ top: "max(1rem, calc(50% - var(--story-h) / 2))" }}
            >
              <div className="bg-muted/40 grid size-full overflow-hidden rounded-3xl border p-8">
                {steps.map((step, index) => (
                  <motion.div
                    key={step.id}
                    data-state={index === active ? "active" : "inactive"}
                    className="col-start-1 row-start-1 flex min-w-0 items-center justify-center"
                    initial={false}
                    animate={index === active ? "shown" : "hidden"}
                    variants={reduce ? fade : crossfade}
                  >
                    {step.visual}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
