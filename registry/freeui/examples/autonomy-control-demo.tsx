"use client"

import * as React from "react"

import {
  AutonomyControl,
  type AutonomyTool,
  type AutonomyValue,
} from "@/registry/freeui/blocks/autonomy-control"

const TOOLS: AutonomyTool[] = [
  {
    id: "calendar.read",
    name: "Read the calendar",
    description: "Who is in and who is out. It changes nothing.",
    risk: "low",
    group: "Reading",
  },
  {
    id: "docs.search",
    name: "Search the docs",
    description: "Briefs, notes and what past launches did.",
    risk: "low",
    group: "Reading",
  },
  {
    id: "metrics.query",
    name: "Read the numbers",
    description: "Sign-ups and trials, by week.",
    risk: "low",
    group: "Reading",
  },
  {
    id: "timeline.update",
    name: "Change the timeline",
    description: "Move dates and owners on a launch plan.",
    risk: "medium",
    group: "The launch plan",
  },
  {
    id: "tasks.assign",
    name: "Assign a task",
    description: "Give a task to Lena, Mateo or Hana.",
    risk: "medium",
    group: "The launch plan",
  },
  {
    id: "files.write",
    name: "Write a file",
    description: "Drafts and plans in the shared folder.",
    risk: "medium",
    group: "Files",
  },
  {
    id: "files.delete",
    name: "Delete a file",
    description: "Gone from the shared folder for everyone.",
    risk: "high",
    group: "Files",
  },
  {
    id: "slack.post",
    name: "Post to a channel",
    description: "Writes as the agent, in #launch.",
    risk: "medium",
    group: "The team",
  },
  {
    id: "email.send",
    name: "Send email",
    description: "Goes to people outside the team.",
    risk: "high",
    group: "The team",
  },
]

// How one team has it set, which is none of the presets, so the bar reads Custom.
const START: AutonomyValue = {
  "calendar.read": "allow",
  "docs.search": "allow",
  "metrics.query": "allow",
  "timeline.update": "ask",
  "tasks.assign": "allow",
  "files.write": "ask",
  "files.delete": "never",
  "slack.post": "allow",
  "email.send": "ask",
}

export default function AutonomyControlDemo() {
  const [value, setValue] = React.useState(START)
  const [allowHighRisk, setAllowHighRisk] = React.useState(false)

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <AutonomyControl
        tools={TOOLS}
        value={value}
        onValueChange={setValue}
        allowHighRisk={allowHighRisk}
        footer={<p>These settings hold for the March launch, and only for this agent.</p>}
      />
      <button
        type="button"
        aria-pressed={allowHighRisk}
        onClick={() => setAllowHighRisk((now) => !now)}
        className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 dark:aria-pressed:bg-input/50 focus-visible:ring-ring/50 aria-pressed:bg-muted inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
      >
        allowHighRisk
        <span className="text-muted-foreground">{allowHighRisk ? "on" : "off"}</span>
      </button>
    </div>
  )
}
