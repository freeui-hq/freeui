"use client"

import * as React from "react"
import { useInView } from "motion/react"

import { cn } from "@/lib/utils"
import { HotkeySheet, Kbd, useHotkeys, type HotkeyGroup } from "@/registry/freeui/ui/hotkeys"

const DRAFTS = [
  { title: "Launch email", author: "Nina Petrova", photo: "nina-petrova", initials: "NP", time: "9:40" },
  { title: "Kite 3.3 changelog", author: "Jonas Tamm", photo: "jonas-tamm", initials: "JT", time: "9:15" },
  { title: "Support replies", author: "Lena Okafor", photo: "lena-okafor", initials: "LO", time: "8:50" },
  { title: "Press note", author: "Amara Mensah", photo: "amara-mensah", initials: "AM", time: "8:30" },
]

const GROUPS: HotkeyGroup[] = [
  {
    title: "Move",
    items: [
      { keys: "j", label: "Next draft" },
      { keys: "k", label: "Previous draft" },
    ],
  },
  {
    title: "Decide",
    items: [
      { keys: "a", label: "Approve" },
      { keys: "u", label: "Undo" },
    ],
  },
  {
    title: "Help",
    items: [
      { keys: "?", label: "Show this list" },
      { keys: "escape", label: "Close it" },
    ],
  },
]

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function HotkeysDemo() {
  const [current, setCurrent] = React.useState(0)
  const [approved, setApproved] = React.useState<number[]>([])
  const [sheet, setSheet] = React.useState(false)
  // An app has them on all the time. This shares its page with others, so only while it can be seen.
  const ref = React.useRef<HTMLElement>(null)
  const isSeen = useInView(ref, { amount: 0.5 })

  const next = () => setCurrent(Math.min(current + 1, DRAFTS.length - 1))
  const previous = () => setCurrent(Math.max(current - 1, 0))

  function approve(index: number) {
    const done = [...approved, index]
    setApproved(done)
    // On to the next that is waiting, from the top again at the end.
    const order = DRAFTS.map((_, step) => (index + step) % DRAFTS.length)
    setCurrent(order.find((other) => !done.includes(other)) ?? index)
  }

  function undo(index: number) {
    setApproved(approved.filter((other) => other !== index))
    setCurrent(index)
  }

  useHotkeys(
    {
      j: next,
      k: previous,
      a: () => {
        if (!approved.includes(current)) approve(current)
      },
      u: () => undo(approved.includes(current) ? current : (approved.at(-1) ?? current)),
    },
    { repeat: ["j", "k"], enabled: isSeen }
  )

  const legend = [
    { keys: "j", label: "Next", onClick: next },
    { keys: "k", label: "Previous", onClick: previous },
    { keys: "a", label: "Approve", onClick: () => !approved.includes(current) && approve(current) },
    { keys: "?", label: "All shortcuts", onClick: () => setSheet(true) },
  ]

  return (
    <section ref={ref} className="w-full max-w-lg overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
      <header className="flex items-baseline justify-between gap-4 px-5 pt-5 pb-3">
        <h3 className="font-semibold tracking-tight">Drafts to approve</h3>
        <p role="status" className="text-sm text-muted-foreground tabular-nums">
          {approved.length} of {DRAFTS.length} approved
        </p>
      </header>

      <ul className="relative px-2 pb-2">
        <li
          aria-hidden
          className="absolute inset-x-2 top-0 h-16 rounded-xl bg-muted transition-[translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ translate: `0 ${current * 100}%` }}
        />
        {DRAFTS.map(({ title, author, photo, initials, time }, index) => {
          const isApproved = approved.includes(index)
          return (
            <li
              key={title}
              aria-current={index === current || undefined}
              className="group relative flex h-16 items-center gap-3 px-3"
            >
              <span
                aria-hidden
                className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-xs font-medium text-accent-foreground"
              >
                {initials}
                <span
                  className="absolute inset-0 bg-cover"
                  style={{ backgroundImage: `url("/images/people/${photo}.webp")` }}
                />
              </span>
              {/* Its area is the whole row. */}
              <button
                type="button"
                onClick={() => setCurrent(index)}
                className="min-w-0 flex-1 text-start outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
              >
                <span className="block truncate text-sm font-medium">{title}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {author}, {time}
                </span>
              </button>
              {isApproved && index !== current ? (
                <span className="flex items-center gap-1.5 pe-1 text-sm text-muted-foreground">
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 text-primary">
                    <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Approved
                </span>
              ) : (
                <button
                  type="button"
                  aria-keyshortcuts={isApproved ? "U" : "A"}
                  onClick={() => (isApproved ? undo(index) : approve(index))}
                  className={cn(
                    "relative inline-flex h-8 items-center rounded-lg border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 pointer-coarse:h-11",
                    index !== current && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:hidden",
                    focusRing
                  )}
                >
                  {isApproved ? "Undo" : "Approve"}
                  <span className="sr-only"> {title}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {/* A touch screen seldom has the keys, and the rows can be pressed. */}
      <footer className="flex flex-wrap items-center gap-1 border-t px-3 py-2.5 pointer-coarse:hidden">
        {legend.map(({ keys, label, onClick }) => (
          <button
            key={keys}
            type="button"
            aria-keyshortcuts={keys.toUpperCase()}
            onClick={onClick}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground transition-colors last:ms-auto hover:bg-muted hover:text-foreground",
              focusRing
            )}
          >
            <Kbd keys={keys} aria-hidden />
            {label}
          </button>
        ))}
      </footer>

      <HotkeySheet groups={GROUPS} open={sheet} onOpenChange={setSheet} hotkey={isSeen ? "?" : null} />
      <p aria-live="polite" className="sr-only">
        {DRAFTS[current]?.title}, {approved.includes(current) ? "approved" : "waiting"}
      </p>
    </section>
  )
}
