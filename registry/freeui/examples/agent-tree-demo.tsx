"use client"

import * as React from "react"

import {
  AgentTree,
  type AgentNode,
  type AgentNodeStatus,
} from "@/registry/freeui/blocks/agent-tree"

// A scripted run of agents. In an app the tree comes from what your orchestrator reports.
type Scripted = {
  id: string
  name: string
  task: string
  /** The stage it starts at, and the one it is finished by. */
  from: number
  to: number
  /** Tokens and spend once it is finished. While it works, it is most of the way there. */
  tokens: number
  cost: number
  duration: string
  /** Where it ends up, if not done. */
  ends?: AgentNodeStatus
  children?: Scripted[]
}

const SCRIPT: Scripted[] = [
  {
    id: "lead",
    name: "Launch agent",
    task: "Plan the Kite 3.2 launch for the week of March 9 and draft the announcement",
    from: 0,
    to: 5,
    tokens: 14200,
    cost: 0.21,
    duration: "2m 48s",
    ends: "waiting",
    children: [
      {
        id: "calendar",
        name: "Calendar agent",
        task: "Find a week in March when Lena, Mateo and Hana are all in",
        from: 0,
        to: 1,
        tokens: 3100,
        cost: 0.04,
        duration: "14s",
      },
      {
        id: "research",
        name: "Research agent",
        task: "Read what went out for 3.1 and what customers asked about afterwards",
        from: 1,
        to: 3,
        tokens: 9800,
        cost: 0.14,
        duration: "1m 06s",
        children: [
          {
            id: "docs",
            name: "Docs agent",
            task: "Pull the 3.1 launch post and the notes from the retro",
            from: 1,
            to: 2,
            tokens: 6400,
            cost: 0.09,
            duration: "38s",
          },
          {
            id: "changelog",
            name: "Changelog agent",
            task: "Read the changelog since 3.1",
            from: 2,
            to: 3,
            tokens: 1200,
            cost: 0.02,
            duration: "9s",
            ends: "failed",
          },
        ],
      },
      {
        id: "draft",
        name: "Draft agent",
        task: "Write the announcement email and one line for the changelog",
        from: 3,
        to: 4,
        tokens: 21400,
        cost: 0.32,
        duration: "52s",
      },
      {
        id: "send",
        name: "Delivery agent",
        task: "Send the announcement once Lena says yes",
        from: 4,
        to: 5,
        tokens: 900,
        cost: 0.01,
        duration: "3s",
        ends: "waiting",
      },
    ],
  },
]

const LAST = 5
// The page opens mid-run and holds there, so its first screen is the same on every load.
const OPENING = 2
const HOLD = 5000
const STAGE = 2200

function nodesOf(stage: number, list: Scripted[] = SCRIPT): AgentNode[] {
  return list.map(
    ({ id, name, task, from, to, tokens, cost, duration, ends = "done", children }) => {
      const done = stage >= to
      const running = !done && stage >= from
      const status: AgentNodeStatus = done ? ends : running ? "running" : "pending"
      return {
        id,
        name,
        task,
        status,
        // Most of the work is counted by the time it is nearly finished; the rest lands with it.
        tokens: done ? tokens : running ? Math.round(tokens * 0.6) : undefined,
        cost: done ? cost : running ? Math.round(cost * 60) / 100 : undefined,
        duration: done ? duration : undefined,
        children: children && nodesOf(stage, children),
      }
    }
  )
}

export default function AgentTreeDemo() {
  const [stage, setStage] = React.useState(OPENING)
  const nodes = React.useMemo(() => nodesOf(stage), [stage])

  React.useEffect(() => {
    if (stage >= LAST) return
    const timer = window.setTimeout(
      () => setStage((at) => at + 1),
      stage === OPENING ? HOLD : STAGE
    )
    return () => window.clearTimeout(timer)
  }, [stage])

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <AgentTree
        title={stage >= LAST ? "Waiting for Lena" : "Agents on the March launch"}
        nodes={nodes}
        defaultExpanded={["lead", "research"]}
        defaultSelected="research"
      />
      <p className="text-muted-foreground me-auto text-xs">
        Arrow keys move through the tree, → and ← open and close a branch.
      </p>
      <button
        type="button"
        onClick={() => setStage(0)}
        className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="text-muted-foreground size-3.5">
          <path
            d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Replay
      </button>
    </div>
  )
}
