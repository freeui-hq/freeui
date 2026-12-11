"use client"

import * as React from "react"

import { EventCalendar, type CalendarEvent } from "@/registry/freeui/blocks/event-calendar"

const TODAY = "2026-12-09"

const blog = { label: "Blog", color: "var(--chart-1)" }
const email = { label: "Email", color: "var(--chart-2)", duration: 45 }
const x = { label: "X", color: "var(--chart-3)", duration: 30 }

// What Kite publishes in December, around a launch on the 15th. What is out already is fixed.
const EVENTS: CalendarEvent[] = [
  { id: "notes", title: "Release notes", start: "2026-12-01T10:00:00-05:00", ...blog, fixed: true },
  { id: "news", title: "Newsletter", start: "2026-12-03T09:00:00-05:00", ...email, fixed: true },
  { id: "case", title: "Case study", start: "2026-12-08T10:00:00-05:00", ...blog, fixed: true },
  { id: "tip", title: "Quick tip", start: "2026-12-09T15:30:00-05:00", ...x },
  { id: "guide", title: "Launch guide", start: "2026-12-10T10:00:00-05:00", ...blog },
  { id: "webinar", title: "Webinar invite", start: "2026-12-11T09:00:00-05:00", ...email },
  { id: "teaser", title: "Teaser", start: "2026-12-14T16:00:00-05:00", ...x },
  { id: "launch", title: "Launch post", start: "2026-12-15T09:00:00-05:00", ...blog },
  { id: "launch-email", title: "Big news", start: "2026-12-15T09:30:00-05:00", ...email },
  { id: "thread", title: "Launch thread", start: "2026-12-15T10:00:00-05:00", ...x },
  { id: "thanks", title: "Thank you", start: "2026-12-15T17:00:00-05:00", ...x },
  { id: "plan", title: "Nine-day plan", start: "2026-12-17T11:00:00-05:00", ...blog },
  { id: "year", title: "Year in review", start: "2026-12-18T09:00:00-05:00", ...email },
  { id: "ask", title: "Ask us", start: "2026-12-22T15:00:00-05:00", ...x },
  { id: "next", title: "What's next", start: "2026-12-29T10:00:00-05:00", ...blog },
]

export default function EventCalendarDemo() {
  const [events, setEvents] = React.useState(EVENTS)
  const [status, setStatus] = React.useState<React.ReactNode>(
    <>
      Drag a post to another day
      <span className="pointer-coarse:hidden">, or press Space on it and use the arrow keys</span>.
    </>
  )

  // Stands in for a server, which takes a moment, and will not publish in the past.
  async function move(id: string, start: string) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    if (start < TODAY) throw new Error("That day has passed.")
    setEvents((events) => events.map((event) => (event.id === id ? { ...event, start } : event)))
  }

  function open(id: string) {
    const event = events.find((event) => event.id === id)
    if (event) setStatus(`This is where your app opens “${event.title}”.`)
  }

  function add(date: string, time = "09:00") {
    const id = `new-${events.length}`
    setEvents([...events, { id, title: "New post", start: `${date}T${time}:00-05:00`, ...blog }])
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <EventCalendar
        events={events}
        defaultDate={TODAY}
        today={TODAY}
        timeZone="America/New_York"
        weekStartsOn={1}
        onEventMove={move}
        onEventClick={open}
        onAdd={add}
      />
      <p role="status" className="mt-4 px-1 text-sm text-pretty text-muted-foreground">
        {status}
      </p>
    </div>
  )
}
