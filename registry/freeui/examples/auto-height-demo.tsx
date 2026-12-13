"use client"

import * as React from "react"

import { AutoHeight } from "@/registry/freeui/ui/auto-height"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

const views = {
  summary: (
    <p className="text-muted-foreground text-sm leading-6">
      Spring release goes out on Thursday 14 May at 10:00. Five people own it, and nothing is late.
    </p>
  ),
  checklist: (
    <ul className="flex flex-col gap-2 text-sm">
      {[
        ["Brief signed off", true],
        ["Launch post drafted", true],
        ["Waitlist email scheduled", true],
        ["Status page ready", false],
        ["Support replies written", false],
      ].map(([label, done]) => (
        <li key={label as string} className="flex items-center gap-2.5">
          <span
            aria-hidden
            className={
              done
                ? "bg-primary text-primary-foreground grid size-4 place-items-center rounded-full"
                : "size-4 rounded-full border"
            }
          >
            {done ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                className="size-2.5"
              >
                <path d="M5 12l5 5L20 7" />
              </svg>
            ) : null}
          </span>
          <span className={done ? "text-muted-foreground line-through" : undefined}>{label}</span>
          <span className="sr-only">{done ? "(done)" : "(to do)"}</span>
        </li>
      ))}
    </ul>
  ),
  notes: (
    <div className="text-muted-foreground flex flex-col gap-3 text-sm leading-6">
      <p>
        Hana wants the post to lead with the timeline view, not the calendar. Amara agreed on
        Monday.
      </p>
      <p>
        If the status page is not ready by Wednesday, Jonas will point the link at the changelog
        instead and we move on.
      </p>
    </div>
  ),
}

type View = keyof typeof views

export default function AutoHeightDemo() {
  const [view, setView] = React.useState<View>("summary")

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SegmentedControl
        aria-label="Show"
        size="sm"
        value={view}
        onValueChange={(value) => setView(value as View)}
        options={[
          { value: "summary", label: "Summary" },
          { value: "checklist", label: "Checklist" },
          { value: "notes", label: "Notes" },
        ]}
        className="self-start"
      />
      <AutoHeight className="bg-card text-card-foreground rounded-xl border p-4">
        <p className="mb-2 font-medium">Spring release</p>
        {views[view]}
      </AutoHeight>
    </div>
  )
}
