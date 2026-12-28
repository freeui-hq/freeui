"use client"

import * as React from "react"

import { ApprovalCard } from "@/registry/freeui/blocks/approval-card"

const EMAIL = `Hi,

Kite 3.2 opens on Thursday 12 March at 9:00. Every task, owner and date for the launch now sits on one timeline, so the whole team sees what ships when.

The beta opens to the waitlist on Monday.`

const BEFORE = "The public launch is on Tuesday 10 March, with the press brief the same morning."
const AFTER = "The public launch is on Thursday 12 March, with the press brief on Tuesday 10 March."
/** What a person made of the agent's change after pressing Edit. */
const EDITED = "The public launch is on Thursday 12 March, with the press brief on Monday 9 March."

/** Stands in for the app saving the decision. */
const save = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export default function ApprovalCardDemo() {
  // Replay starts both cards over, and the second one fails its first attempt again.
  const [round, setRound] = React.useState(0)
  // Edit hands the request back to the app, which here rewrites what the agent proposed.
  const [edited, setEdited] = React.useState(false)
  const tries = React.useRef(0)

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <div key={round} className="flex w-full flex-col gap-4">
        <ApprovalCard
          title="Send the launch announcement to 1,240 customers"
          agent="Kite agent"
          tool="email.send"
          summary="One email, to everyone who asked to hear about the launch."
          risk="high"
          details={[
            { label: "To", value: "1,240 customers on the launch list" },
            { label: "Subject", value: "Plan your next launch on one timeline" },
            { label: "Reply to", value: "lena@kite.example" },
          ]}
          reason="The timeline is signed off and Thursday is the date in Lena's brief."
          preview={<p className="whitespace-pre-line">{EMAIL}</p>}
          expiresIn={180}
          onApprove={() => save(800)}
          onDeny={() => save(500)}
        />

        <ApprovalCard
          title="Move the launch date in the shared timeline"
          agent="Kite agent"
          tool="timeline.update"
          risk="medium"
          details={[
            { label: "Timeline", value: "March launch" },
            { label: "Changes", value: edited ? "2 milestones, edited" : "2 milestones" },
          ]}
          changes={{ before: BEFORE, after: edited ? EDITED : AFTER }}
          allowAlways
          onEdit={() => setEdited(true)}
          onApprove={async () => {
            tries.current += 1
            await save(600)
            // The first attempt in each round fails, to show what the card does then.
            if (tries.current === 1) throw new Error("The timeline service is not answering.")
          }}
          onDeny={() => save(500)}
        />
      </div>

      <button
        type="button"
        onClick={() => {
          tries.current = 0
          setEdited(false)
          setRound((now) => now + 1)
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
