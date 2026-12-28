import { cn } from "@/lib/utils"

export type ChangeTag = "new" | "improved" | "fixed"

export type ChangelogEntry = {
  version: string
  /** As people read it, e.g. "Dec 2, 2026". */
  date: string
  /** Machine-readable, e.g. "2026-12-02". */
  dateTime: string
  title: string
  summary: string
  tags?: ChangeTag[]
  changes?: string[]
  href?: string
}

export interface ChangelogTimelineProps {
  title?: string
  description?: string
  entries?: ChangelogEntry[]
  /** A way to follow along, next to the heading. Pass null to hide it. */
  subscribe?: { label: string; href: string } | null
  /** Link under the last entry. Pass null to hide it. */
  older?: { label: string; href: string } | null
}

const TAGS: Record<ChangeTag, { label: string; className: string }> = {
  new: { label: "New", className: "bg-primary text-primary-foreground" },
  improved: { label: "Improved", className: "bg-accent text-accent-foreground" },
  fixed: { label: "Fixed", className: "bg-muted text-muted-foreground" },
}

const ENTRIES: ChangelogEntry[] = [
  {
    version: "3.2",
    date: "Dec 2, 2026",
    dateTime: "2026-12-02",
    title: "Launch pages you can schedule",
    summary: "Write the launch page with the team, then set it to publish at the minute you launch. Kite also posts the changelog entry and sends the email.",
    tags: ["new"],
    changes: ["Schedule a launch page, a changelog post and an email together", "Preview links for reviewers outside your workspace", "Custom domains for launch pages on the Business plan"],
  },
  {
    version: "3.1",
    date: "Nov 18, 2026",
    dateTime: "2026-11-18",
    title: "Dependencies on the timeline",
    summary: "Tasks can now wait on other tasks. Move one and everything that depends on it moves with it, so the plan never quietly breaks.",
    tags: ["new", "improved"],
    changes: ["Draw a dependency by dragging from one task to another", "A warning when a change would push the launch date", "Faster timeline for launches with more than 200 tasks"],
  },
  {
    version: "3.0",
    date: "Nov 4, 2026",
    dateTime: "2026-11-04",
    title: "Kite 3: one timeline for every launch",
    summary: "Every launch in the workspace on a single timeline, so you can see when two launches compete for the same people or the same week.",
    tags: ["new"],
    changes: ["Workspace timeline across all launches", "Filters by team, owner and status", "Keyboard shortcuts for moving tasks"],
  },
  {
    version: "2.9",
    date: "Oct 21, 2026",
    dateTime: "2026-10-21",
    title: "Faster search and twelve fixes",
    summary: "Search now finds tasks, comments and launch pages as you type, and a dozen small things work the way they always should have.",
    tags: ["improved", "fixed"],
  },
]

/**
 * A changelog: releases on a timeline, newest first, each with its date, version, tags,
 * a summary and the list of changes.
 */
export function ChangelogTimeline({
  title = "Changelog",
  description = "New features, improvements and fixes. A release every two weeks.",
  entries = ENTRIES,
  subscribe = { label: "Get updates by email", href: "#" },
  older = { label: "See older releases", href: "#" },
}: ChangelogTimelineProps) {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-4xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">{title}</h2>
            <p className="mt-3 text-lg text-pretty text-muted-foreground">{description}</p>
          </div>
          {subscribe ? (
            <a
              href={subscribe.href}
              className="inline-flex h-9 w-fit shrink-0 items-center rounded-full border bg-background px-4 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {subscribe.label}
            </a>
          ) : null}
        </div>

        <ol className="mt-16">
          {entries.map((entry, index) => {
            const last = index === entries.length - 1
            return (
              <li
                key={entry.version}
                className={cn("relative grid gap-3 pl-8 md:grid-cols-[9rem_1fr] md:gap-10 md:pl-0", !last && "pb-14")}
              >
                {/* The line, then the dot. The newest dot breathes once in a while. */}
                {!last ? (
                  <span aria-hidden className="absolute top-2 bottom-0 left-[5.5px] w-px bg-border md:left-[calc(10.25rem-0.5px)]" />
                ) : null}
                <span aria-hidden className="absolute top-1.5 left-0 size-3 md:left-[calc(10.25rem-6px)]">
                  {index === 0 ? (
                    <span className="absolute inset-0 animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-primary/40 motion-reduce:hidden" />
                  ) : null}
                  <span
                    className={cn(
                      "absolute inset-0 rounded-full border-2 border-background",
                      index === 0 ? "bg-primary" : "bg-muted-foreground/40"
                    )}
                  />
                </span>

                <div className="flex items-baseline gap-3 md:flex-col md:gap-1">
                  <time dateTime={entry.dateTime} className="text-sm font-medium">
                    {entry.date}
                  </time>
                  <span className="text-sm text-muted-foreground tabular-nums">v{entry.version}</span>
                </div>

                <article>
                  <h3 className="text-xl font-medium tracking-tight text-balance">
                    {entry.href ? (
                      <a
                        href={entry.href}
                        className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        {entry.title}
                      </a>
                    ) : (
                      entry.title
                    )}
                  </h3>
                  {entry.tags?.length ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <span key={tag} className={cn("rounded-full px-2 py-0.5 text-xs font-medium", TAGS[tag].className)}>
                          {TAGS[tag].label}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">{entry.summary}</p>
                  {entry.changes?.length ? (
                    <ul className="mt-4 flex list-disc flex-col gap-1.5 pl-5 text-sm marker:text-muted-foreground">
                      {entry.changes.map((change) => (
                        <li key={change}>{change}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              </li>
            )
          })}
        </ol>

        {older ? (
          <div className="mt-14 pl-8 md:pl-[11.5rem]">
            <a
              href={older.href}
              className="rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {older.label}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  )
}
