"use client"

import * as React from "react"

import { ToolCall, ToolCallGroup, type ToolCallStatus } from "@/registry/freeui/ui/tool-call"

// A scripted run. In an app these come from your agent's events as each tool answers.
type Stage = {
  metrics: ToolCallStatus
  /** null until the agent gets that far. */
  slack: ToolCallStatus | null
  /** Milliseconds before the next stage. The last one rests. */
  ms?: number
}

// The page opens mid-run and holds there a while, so its first screen is the same on every load.
const RUN: Stage[] = [
  { metrics: "running", slack: null, ms: 6000 },
  { metrics: "done", slack: "waiting", ms: 2800 },
  { metrics: "done", slack: "running", ms: 1600 },
  { metrics: "done", slack: "failed" },
]

const AFTER_RETRY: Stage[] = [
  { metrics: "done", slack: "running", ms: 1400 },
  { metrics: "done", slack: "done" },
]

const SIGNUPS = [
  { week: "Launch week", signups: 1840, trials: 420 },
  { week: "Week after", signups: 970, trials: 260 },
  { week: "Second week", signups: 540, trials: 150 },
]

/** A result view of our own, in place of the output: what the last launch did, week by week. */
function Signups() {
  return (
    <table className="w-full text-xs tabular-nums">
      <caption className="text-muted-foreground pb-1.5 text-start text-xs font-medium">
        Kite 2.8, the last launch
      </caption>
      <thead className="text-muted-foreground">
        <tr>
          <th scope="col" className="py-1 text-start font-medium">
            Week
          </th>
          <th scope="col" className="py-1 text-end font-medium">
            Sign-ups
          </th>
          <th scope="col" className="py-1 text-end font-medium">
            Trials
          </th>
        </tr>
      </thead>
      <tbody>
        {SIGNUPS.map(({ week, signups, trials }) => (
          <tr key={week} className="border-t">
            <th scope="row" className="py-1.5 text-start font-normal">
              {week}
            </th>
            <td className="py-1.5 text-end">{signups.toLocaleString("en-US")}</td>
            <td className="py-1.5 text-end">{trials.toLocaleString("en-US")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function ToolCallDemo() {
  const [run, setRun] = React.useState({ stages: RUN, at: 0 })
  const stage = run.stages[run.at] ?? RUN[0]!
  // The numbers open themselves once they are in, until someone closes them again.
  const [shut, setShut] = React.useState(false)

  React.useEffect(() => {
    if (stage.ms === undefined) return
    const timer = window.setTimeout(() => setRun((now) => ({ ...now, at: now.at + 1 })), stage.ms)
    return () => window.clearTimeout(timer)
  }, [stage])

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <div className="flex w-full flex-col gap-3">
        <p className="text-sm leading-6 text-pretty">
          I have the week of March 9 from the calendar and Lena&rsquo;s brief. Here is what the last
          launch did, so we can set a target for this one.
        </p>

        <ToolCallGroup>
          <ToolCall
            name="calendar.search"
            title="Checked the team's calendar"
            duration="1.2s"
            input={{ week: "2026-03-09", people: ["Lena", "Mateo", "Hana"] }}
            output={{
              free: ["Mon 9", "Tue 10", "Thu 12"],
              busy: [
                { who: "Mateo", when: "Wed 11, from 14:00" },
                { who: "Lena", when: "Fri 13, all day" },
              ],
            }}
          />
          <ToolCall
            name="docs.search"
            title="Read the launch brief"
            duration="0.9s"
            input={{ query: "Kite 3.2 launch brief", limit: 1 }}
            output={
              "Kite 3.2 — launch brief\nOwner: Lena\nLead with the shared timeline.\nHold the pricing change for 3.3."
            }
          />
          <ToolCall
            name="email.draft"
            title="Drafted the announcement"
            duration="2.4s"
            input={{ audience: "customers", tone: "plain" }}
            output={
              "Subject: Plan your next launch on one timeline\n\nKite 3.2 puts every task, owner and date for a launch in one place, so the whole team sees what ships when."
            }
          />
        </ToolCallGroup>

        <ToolCall
          name="metrics.query"
          title="Read the last launch's numbers"
          status={stage.metrics}
          duration={stage.metrics === "done" ? "3.1s" : undefined}
          input={{ metric: ["signups", "trials"], since: "2025-11-04", by: "week" }}
          open={stage.metrics === "done" && !shut}
          onOpenChange={(open) => setShut(!open)}
        >
          {stage.metrics === "done" ? <Signups /> : null}
        </ToolCall>

        {stage.slack ? (
          <ToolCall
            name="slack.post"
            title="Posted the plan to #launch"
            status={stage.slack}
            duration={stage.slack === "done" ? "0.8s" : undefined}
            input={{ channel: "#launch", text: "Launch plan for the week of March 9" }}
            output={stage.slack === "done" ? { ok: true, ts: "1772712000.000200" } : undefined}
            error={stage.slack === "failed" ? "Slack did not answer in time." : undefined}
            onRetry={
              stage.slack === "failed" ? () => setRun({ stages: AFTER_RETRY, at: 0 }) : undefined
            }
          />
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => {
          setRun({ stages: RUN, at: 0 })
          setShut(false)
        }}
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
