"use client"

import * as React from "react"

import { PlanEditor, type PlanStep } from "@/registry/freeui/blocks/plan-editor"

// What the agent proposed. In an app these come back from the model before it runs anything.
const FIRST: PlanStep[] = [
  {
    id: "brief",
    title: "Read Lena's brief and last quarter's launch notes",
    tool: "docs.search",
    risk: "low",
  },
  {
    id: "calendar",
    title: "Check who is in the week of March 9",
    detail: "Mateo is out on Wednesday afternoon and Lena on Friday.",
    tool: "calendar.freeBusy",
    risk: "low",
  },
  {
    id: "timeline",
    title: "Draft the launch timeline with four milestones",
    tool: "kite.timeline.write",
    risk: "medium",
  },
  {
    id: "email",
    title: "Write the announcement email",
    detail: "One for customers, one line for the changelog.",
    tool: "drafts.create",
    risk: "medium",
  },
  {
    id: "send",
    title: "Send the announcement to everyone on the launch list",
    detail: "2,400 people. This one cannot be taken back.",
    tool: "email.send",
    risk: "high",
  },
]

// The shorter plan it comes back with when someone asks for another.
const SECOND: PlanStep[] = [
  {
    id: "brief-2",
    title: "Read Lena's brief",
    tool: "docs.search",
    risk: "low",
  },
  {
    id: "timeline-2",
    title: "Draft the launch timeline and leave Friday clear",
    tool: "kite.timeline.write",
    risk: "medium",
  },
  {
    id: "review-2",
    title: "Put the announcement in Lena's drafts for her to send",
    detail: "Nothing goes out without her.",
    tool: "drafts.create",
    risk: "medium",
  },
]

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export default function PlanEditorDemo() {
  const [steps, setSteps] = React.useState(FIRST)
  const [running, setRunning] = React.useState(false)

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <PlanEditor
        title="Plan for the March launch"
        estimate="about 4 minutes"
        steps={steps}
        onStepsChange={setSteps}
        locked={running}
        onRun={async () => {
          await wait(900)
          setRunning(true)
        }}
        onRegenerate={async () => {
          await wait(1100)
          setSteps(SECOND)
        }}
      />
      {running ? (
        <button
          type="button"
          onClick={() => {
            setRunning(false)
            setSteps(FIRST)
          }}
          className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className="text-muted-foreground size-3.5"
          >
            <path
              d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Start the plan again
        </button>
      ) : (
        <p className="text-muted-foreground text-xs">
          Press a step to rename it, Alt and an arrow to move it, or the handle to drag it.
        </p>
      )}
    </div>
  )
}
