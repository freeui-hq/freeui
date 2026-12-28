"use client"

import * as React from "react"

import { AgentInbox, type InboxItem } from "@/registry/freeui/blocks/agent-inbox"

// What is waiting when the page opens, so its first screen is the same on every load.
const START: InboxItem[] = [
  {
    id: "email",
    kind: "approval",
    title: "Send the launch email to 1,240 customers",
    agent: "Launch agent",
    time: "4m ago",
    urgency: "high",
    summary: "Thursday at 9:00, from the Kite address. Lena has approved the copy.",
  },
  {
    id: "week",
    kind: "question",
    title: "Which week should the beta open?",
    agent: "Planning agent",
    time: "11m ago",
    summary: "The timeline works for the 9th or the 16th. Mateo is out on Wednesday the 11th.",
  },
  {
    id: "changelog",
    kind: "failure",
    title: "Could not post to the changelog",
    agent: "Release agent",
    time: "26m ago",
    summary: "The changelog answered 503 twice. Nothing was published.",
  },
  {
    id: "brief",
    kind: "review",
    title: "Draft of the press brief",
    agent: "Writing agent",
    time: "1h ago",
    summary: "Two paragraphs and a quote from Hana, ready to read over.",
  },
  {
    id: "workspace",
    kind: "approval",
    title: "Add Hana to the launch workspace",
    agent: "Admin agent",
    time: "2h ago",
    urgency: "low",
  },
]

// One more comes in while the page is open, and goes to the top because it is urgent.
const LATER: InboxItem = {
  id: "budget",
  kind: "approval",
  title: "Raise the March agent budget to $60",
  agent: "Billing agent",
  time: "just now",
  urgency: "high",
  summary: "The run is at $37 of $40 and three steps are left.",
}

/** Milliseconds before it arrives, and how long a save takes. */
const ARRIVES = 7000
const SAVES = 700

export default function AgentInboxDemo() {
  const [items, setItems] = React.useState(START)
  const [note, setNote] = React.useState("")
  const [came, setCame] = React.useState(false)
  // The first attempt at the email fails, to show a row coming back when it is not saved.
  const tried = React.useRef(new Set<string>())

  React.useEffect(() => {
    if (came) return
    const timer = window.setTimeout(() => {
      setItems((all) => (all.some((item) => item.id === LATER.id) ? all : [LATER, ...all]))
      setCame(true)
    }, ARRIVES)
    return () => window.clearTimeout(timer)
  }, [came])

  // Stands in for your API. Whatever it returns, the row has already left the list.
  function save(id: string, said: string) {
    return new Promise((resolve, reject) => {
      window.setTimeout(() => {
        if (id === "email" && !tried.current.has(id)) {
          tried.current.add(id)
          reject(new Error("The mail service did not answer."))
          return
        }
        setItems((all) => all.filter((item) => item.id !== id))
        setNote(said)
        resolve(null)
      }, SAVES)
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <AgentInbox
        items={items}
        onApprove={(id) => save(id, "Approved. Your agent is going ahead with it.")}
        onDeny={(id) => save(id, "Denied. Your agent has stopped there.")}
        onAnswer={(id, text) => save(id, `Answered: ${text}`)}
        onRetry={(id) => save(id, "Trying that step again.")}
        onDismiss={(id) => save(id, "Dismissed.")}
        onOpen={(id) => setNote(`Opening ${items.find((item) => item.id === id)?.title ?? id}.`)}
      />

      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground min-w-0 flex-1 text-sm text-pretty empty:hidden">
          {note}
        </p>
        <button
          type="button"
          onClick={() => {
            tried.current.clear()
            setItems(START)
            setNote("")
            setCame(true)
          }}
          className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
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
          Start over
        </button>
      </div>
    </div>
  )
}
