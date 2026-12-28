"use client"

import * as React from "react"

import { PresenceList } from "@/registry/freeui/ui/presence-list"

const ideas = [
  "Book the room for Thursday",
  "Ask Priya for the final numbers",
  "Check the post on a phone",
  "Thank the beta testers",
  "Archive last quarter's plan",
]

export default function PresenceListDemo() {
  const [tasks, setTasks] = React.useState([
    { id: 1, text: "Write the launch post" },
    { id: 2, text: "Schedule the waitlist email" },
    { id: 3, text: "Turn on the status page" },
  ])
  const [draft, setDraft] = React.useState("")
  const [message, setMessage] = React.useState("")
  const nextId = React.useRef(4)
  const field = React.useRef<HTMLInputElement>(null)

  const full = tasks.length >= 5

  function add(event: React.FormEvent) {
    event.preventDefault()
    if (full) return
    const text = draft.trim() || ideas[(nextId.current - 4) % ideas.length]!
    setTasks((current) => [...current, { id: nextId.current++, text }])
    setDraft("")
    setMessage(`Added ${text}.`)
  }

  function remove(id: number, text: string) {
    setTasks((current) => current.filter((task) => task.id !== id))
    setMessage(`Removed ${text}.`)
    // The button goes with its row, so the focus goes back to the field.
    field.current?.focus()
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <form onSubmit={add} className="flex gap-2">
        <input
          ref={field}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={full ? "Five is plenty for one day" : "Add a task"}
          aria-label="New task"
          className="bg-background placeholder:text-muted-foreground focus-visible:ring-ring/50 h-9 min-w-0 flex-1 rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
        />
        <button
          type="submit"
          aria-disabled={full || undefined}
          className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground focus-visible:ring-ring/50 h-9 shrink-0 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-[3px] aria-disabled:opacity-50"
        >
          Add
        </button>
      </form>
      <PresenceList aria-label="Tasks" gap={6}>
        {tasks.map((task) => (
          <div
            key={task.id}
            className="bg-card text-card-foreground flex items-center gap-2 rounded-lg border py-1.5 pr-1.5 pl-3 text-sm"
          >
            <span className="min-w-0 flex-1 truncate">{task.text}</span>
            <button
              type="button"
              aria-label={`Remove ${task.text}`}
              onClick={() => remove(task.id, task.text)}
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 grid size-7 shrink-0 place-items-center rounded-md outline-none focus-visible:ring-[3px]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
                className="size-3.5"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        ))}
      </PresenceList>
      {tasks.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nothing left to do.</p>
      ) : null}
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}
