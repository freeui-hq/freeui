"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { animate, AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export type CalendarEvent = {
  id: string
  title: string
  /** An instant, ISO 8601 with an offset or Z: "2026-12-14T09:30:00Z". */
  start: string
  /** Minutes. An hour by default. */
  duration?: number
  /** A word about it, such as where it is published. */
  label?: string
  /** Any CSS colour for its mark. The theme's primary by default. */
  color?: string
  /** Stays where it is, as what is already published does. */
  fixed?: boolean
}

type View = "month" | "week"

export interface EventCalendarProps
  extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** What is planned, in any order. */
  events: CalendarEvent[]
  /** A day in the month or week to begin with, "2026-12-09". Required, as there is no clock while rendering. */
  defaultDate: string
  /** Controlled: the chosen day. The month or week that has it shows. */
  date?: string
  onDateChange?: (date: string) => void
  /** Controlled: whether a month or a week shows. */
  view?: View
  /** Uncontrolled: which of them shows at first. */
  defaultView?: View
  onViewChange?: (view: View) => void
  /** Marked as today. Left out, it is read from the clock once the page has loaded. */
  today?: string
  /** Events are shown and moved in this time zone, whatever the browser's. */
  timeZone?: string
  /** Locale of every date and time. */
  locale?: string
  /** 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1
  /** Lets events be moved. Called with the new start, "2026-12-15T09:30:00Z". A promise that rejects puts the event back. */
  onEventMove?: (id: string, start: string) => void | Promise<unknown>
  onEventClick?: (id: string) => void
  /** Adds a way to add something on a day. A press on an hour of the week says which, "09:30". */
  onAdd?: (date: string, time?: string) => void
}

/** A day and a time of day, as the calendar and the clock on a wall have them. */
type Wall = {
  /** "2026-12-09" */
  day: string
  /** Minutes after midnight. */
  minutes: number
}

/** An event as it is drawn, with where it is in the calendar's time zone. */
type Item = CalendarEvent & Wall & { at: number; length: number }

/** While the app still has an event at `from`, the calendar shows it at `to`. Both are instants. */
type Moves = Record<string, { from: number; to: number }>

/** An event that has been picked up, and where it would land. The day is null over none. */
type Held = { id: string; by: "pointer" | "keys"; day: string | null; minutes: number }

type Box = { x: number; y: number; width: number; height: number }

/** A line in the month, a box in the week, or a row in a list of one day's events. */
type Shape = "line" | "box" | "row"

/** A press on an event, which may turn into a drag. */
type Press = {
  item: Item
  source: HTMLElement
  shape: Shape
  /** Where the event was as it was pressed. */
  box: Box
  pointerId: number
  touch: boolean
  startX: number
  startY: number
  x: number
  y: number
  lifted: boolean
  moved: boolean
  /** Whether a finger is over the days above the hours, which the event would cover. */
  small: boolean
  /** Running while a finger rests on it. */
  resting?: number
  /** Running while it is held over the button to another page. */
  turning?: number
  listening: AbortController
}

const MINUTE = 60_000
const DAY = 86_400_000
/** In the week an event moves by this many minutes. */
const STEP = 15
/** A shorter event is drawn as long as this, to have room for its name. */
const SHORTEST = 30
/** The hour the week begins scrolled to. */
const MORNING = 7
/** How far a mouse moves, in px, before a press is a drag. */
const SLOP = 4
/** How long a finger rests on an event to pick it up, in ms, and how far it may stray meanwhile, in px. */
const HOLD = 250
const STRAY = 10
/** This near the top or bottom edge, in px, a held event scrolls what is there. */
const EDGE = 48
/** How long an event is held over the button to another page before it turns, in ms. */
const TURN = 600

const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
const INSTANT = { duration: 0 }

// The lines of a day in the month, in rem: what is above them, and what each takes, for a mouse and
// for a finger. FIT is how many there is room for, by the number of weeks, until it is measured.
const ABOVE = 2.125
const LINE = { fine: 1.625, coarse: 2.875 }
const FIT: Record<number, number> = { 4: 4, 5: 3, 6: 2 }

// ─── Days and times ──────────────────────────────────────────────────────────

// A day is a string such as "2026-12-09", and is counted in UTC, where each has 24 hours.
const msOf = (day: string) => Date.parse(`${day}T00:00:00Z`)
const dayAt = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const addDays = (day: string, count: number) => dayAt(msOf(day) + count * DAY)

/** The same day of another month, or that month's last when it is too short. */
function addMonths(day: string, count: number) {
  const [year = 0, month = 0, date = 0] = day.split("-").map(Number)
  const last = new Date(Date.UTC(year, month + count, 0)).getUTCDate()
  return dayAt(Date.UTC(year, month - 1 + count, Math.min(date, last)))
}

const startOfWeek = (day: string, startsOn: number) =>
  addDays(day, -((new Date(msOf(day)).getUTCDay() - startsOn + 7) % 7))

/** The days that show: one week, or every week with a day of the month in it. */
function daysOf(view: View, date: string, startsOn: number) {
  const month = `${date.slice(0, 7)}-01`
  const first = startOfWeek(view === "week" ? date : month, startsOn)
  const weeks = view === "week" ? 1 : Math.ceil((msOf(addMonths(month, 1)) - msOf(first)) / DAY / 7)
  return Array.from({ length: weeks * 7 }, (_, index) => addDays(first, index))
}

// One clock for each time zone. Making one is slow, and every event needs it.
const clocks = new Map<string, Intl.DateTimeFormat>()

/** How far ahead of UTC the clocks in a time zone are at an instant, in ms. */
function offsetAt(instant: number, timeZone: string) {
  if (timeZone === "UTC") return 0
  let clock = clocks.get(timeZone)
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
    clocks.set(timeZone, clock)
  }
  // Read by name, whatever order they come in.
  const parts = clock.formatToParts(instant)
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  const wall = Date.UTC(
    read("year"),
    read("month") - 1,
    read("day"),
    read("hour"),
    read("minute"),
    read("second")
  )
  return wall - Math.floor(instant / 1000) * 1000
}

/** What the calendar and the clock on a wall say in a time zone at an instant. */
function wallAt(instant: number, timeZone: string): Wall {
  const wall = instant + offsetAt(instant, timeZone)
  const day = dayAt(wall)
  return { day, minutes: Math.floor((wall - msOf(day)) / MINUTE) }
}

/**
 * The instant at which the calendar and the clock on a wall say this. A time that comes twice, as
 * clocks go back, means the first. One that is skipped, as they go forward, means as long after.
 */
function instantAt({ day, minutes }: Wall, timeZone: string) {
  const wall = msOf(day) + minutes * MINUTE
  // Clocks do not change twice in two days, so one of these is right.
  const before = offsetAt(wall - DAY, timeZone)
  const after = offsetAt(wall + DAY, timeZone)
  const right = [before, after].find((offset) => offsetAt(wall - offset, timeZone) === offset)
  return wall - (right ?? before)
}

/** When an event starts. Without an offset that would be another time in every browser, so it is read as UTC. */
const startOf = ({ start }: CalendarEvent) =>
  Date.parse(/T[\d:.]+$/.test(start) ? `${start}Z` : start)

/** The events that have a start, in order. */
function readEvents(events: CalendarEvent[], moves: Moves, timeZone: string): Item[] {
  return events
    .flatMap((event) => {
      const start = startOf(event)
      if (Number.isNaN(start)) return []
      const move = moves[event.id]
      const at = move?.from === start ? move.to : start
      return [{ ...event, ...wallAt(at, timeZone), at, length: Math.max(1, event.duration ?? 60) }]
    })
    .sort((a, b) => a.at - b.at)
}

/** "09:30" */
const clockOf = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

/** Where the events of a day go in its column. Those that overlap share the width. */
function sideBySide(items: Item[]) {
  const places = new Map<string, { lane: number; lanes: number }>()
  let together: { id: string; lane: number }[] = []
  // When each lane is free again, in minutes after midnight.
  let free: number[] = []
  const done = () => {
    for (const { id, lane } of together) places.set(id, { lane, lanes: free.length })
    together = []
    free = []
  }
  for (const { id, minutes, length } of items) {
    if (free.every((time) => time <= minutes)) done()
    const open = free.findIndex((time) => time <= minutes)
    const lane = open === -1 ? free.length : open
    free[lane] = minutes + Math.max(length, SHORTEST)
    together.push({ id, lane })
  }
  done()
  return places
}

/**
 * How dates and times are written. A browser may write them another way than the server did, so
 * whatever shows one suppresses React's warning about it, and nothing else depends on it.
 */
function formatsFor(locale: string, timeZone: string) {
  // The days are laid out by this calendar, so they are called by it as well, wherever it is read.
  const calendar = "gregory"
  const onDay = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, { ...options, calendar, timeZone: "UTC" })
    return (day: string) => format.format(msOf(day))
  }
  const clockIn = (zone: string) => {
    const full = new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      calendar,
      timeZone: zone,
    })
    const hour = new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: zone })
    // On the hour "9 AM" says it all, but a clock of 24 hours keeps its "09:00".
    const brief = full.resolvedOptions().hour12
    return {
      at: (instant: number, minutes: number) =>
        (brief && minutes % 60 === 0 ? hour : full).format(instant),
      between: (from: number, to: number) => full.formatRange(from, to),
    }
  }
  const here = clockIn(timeZone)
  const utc = clockIn("UTC")
  const months = new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    calendar,
    timeZone: "UTC",
  })
  const number = new Intl.NumberFormat(locale, { useGrouping: false })
  const zone = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" })
  return {
    month: onDay({ month: "long", year: "numeric" }),
    months: (from: string, to: string) => months.formatRange(msOf(from), msOf(to)),
    date: onDay({ weekday: "long", month: "long", day: "numeric" }),
    weekday: onDay({ weekday: "long" }),
    shortWeekday: onDay({ weekday: "short" }),
    narrowWeekday: onDay({ weekday: "narrow" }),
    number: (day: string) => number.format(Number(day.slice(8))),
    clock: (minutes: number) => utc.at(minutes * MINUTE, minutes),
    time: ({ at, minutes }: Item) => here.at(at, minutes),
    range: ({ at, length }: Item) => here.between(at, at + length * MINUTE),
    /** What the time zone is called on a day, such as "EST". */
    zone: (day: string) =>
      zone.formatToParts(msOf(day)).find((part) => part.type === "timeZoneName")?.value,
  }
}

// The clock, to the minute. There is none on the server, or while React hydrates its HTML.
const everyMinute = (changed: () => void) => {
  const timer = window.setInterval(changed, 10_000)
  return () => window.clearInterval(timer)
}
const readMinute = () => Math.floor(Date.now() / MINUTE)
const noMinute = () => null

const subscribeNothing = () => () => {}

const isPromise = (value: unknown): value is Promise<unknown> =>
  typeof (value as Promise<unknown> | undefined)?.then === "function"

const mix = (from: number, to: number, progress: number) => from + (to - from) * progress
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/** Whether an element shows, and not on a page that is sliding out. */
const isShown = (element: Element) =>
  element.getClientRects().length > 0 && !element.closest("[inert]")

/** Where an element is. On a page that is sliding in, where it will be. */
function boxOf(element: Element): Box {
  const { x, y, width, height } = element.getBoundingClientRect()
  const page = element.closest("[data-page]")
  const frame = page?.parentElement
  const slid = page && frame ? page.getBoundingClientRect().x - frame.getBoundingClientRect().x : 0
  return { x: x - slid, y, width, height }
}

// ─── The parts ───────────────────────────────────────────────────────────────

const ring = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// On a touch screen there are 44px to press, past the edges of what is seen.
const control = cn(
  "relative inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg border bg-background text-sm font-medium shadow-xs transition-colors select-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50",
  "pointer-coarse:h-9 pointer-coarse:min-w-9 pointer-coarse:after:absolute pointer-coarse:after:-inset-1",
  ring
)

const quietButton = cn(
  "relative grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground transition-[opacity,background-color,color] hover:bg-muted hover:text-foreground focus-visible:opacity-100",
  "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5",
  ring
)

const ICONS = {
  back: "M10 4 6 8l4 4",
  on: "m6 4 4 4-4 4",
  plus: "M8 3.5v9M3.5 8h9",
  close: "m4.5 4.5 7 7m0-7-7 7",
}

function Icon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("size-4", className)}>
      <path
        d={ICONS[name]}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** What every part of the calendar needs to know. */
type Calendar = {
  date: string
  today: string | undefined
  text: ReturnType<typeof formatsFor>
  eventsOn: (day: string) => Item[]
  held: Held | null
  /** The event in the air, held or on its way down, as it would be there. */
  airborne: Item | undefined
  /** Events whose move the app is still saving. */
  saving: string[]
  /** Whether events can be moved, be opened and be added. */
  moves: boolean
  opens: boolean
  adds: boolean
  hintId: string
}

const CalendarContext = React.createContext<Calendar | null>(null)

function useCalendar() {
  const calendar = React.useContext(CalendarContext)
  if (!calendar) throw new Error("The parts of a calendar must be used inside <EventCalendar>.")
  return calendar
}

/** An event's colour, or a ring that turns while its move is being saved. */
function Mark({ saving }: { saving: boolean }) {
  return saving ? (
    <span
      aria-hidden
      className="size-2.5 shrink-0 animate-spin rounded-full border-[1.5px] border-(--event)/30 border-t-(--event) motion-reduce:animate-none"
    />
  ) : (
    <span aria-hidden className="mx-px size-2 shrink-0 rounded-full bg-(--event)" />
  )
}

/** What an event says, in each of its shapes. */
function EventFace({ item, shape }: { item: Item; shape: Shape }) {
  const calendar = useCalendar()
  const { text } = calendar
  const saving = calendar.saving.includes(item.id)
  const stays = calendar.moves && item.fixed
  const name = cn("font-medium", stays && "text-muted-foreground")
  const notes = [
    shape !== "row" && item.label,
    stays && "cannot be moved",
    saving && "saving",
  ].filter(Boolean)
  const hidden = notes.length ? <span className="sr-only"> {notes.join(", ")}</span> : null

  if (shape === "row") {
    return (
      <>
        <span className="flex h-5 items-center">
          <Mark saving={saving} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate", name)}>{item.title}</span>
          <span
            suppressHydrationWarning
            className="block truncate text-xs text-muted-foreground tabular-nums"
          >
            {text.range(item)}
            {item.label ? `, ${item.label}` : ""}
          </span>
          {hidden}
        </span>
      </>
    )
  }

  const time = (
    <time
      dateTime={new Date(item.at).toISOString()}
      suppressHydrationWarning
      className={cn(
        "shrink-0 text-muted-foreground tabular-nums",
        // Where there is no room for both, the name matters more.
        shape === "line" && "@max-5xl:sr-only pointer-coarse:@max-5xl:not-sr-only",
        shape === "box" && "@max-[7rem]/event:sr-only"
      )}
    >
      {text.time(item)}
    </time>
  )

  if (shape === "box") {
    return (
      <>
        <span aria-hidden className="absolute inset-y-1 start-1 w-[3px] rounded-full bg-(--event)" />
        <span className={cn("max-w-full", item.length < 60 ? "truncate" : "line-clamp-2 shrink-0", name)}>
          {item.title}
        </span>{" "}
        {time}
        {saving ? (
          <span className="absolute end-1.5 bottom-1.5">
            <Mark saving />
          </span>
        ) : null}
        {hidden}
      </>
    )
  }

  return (
    <>
      <Mark saving={saving} />
      <span className="flex min-w-0 flex-1 items-baseline gap-1 pointer-coarse:flex-col pointer-coarse:items-stretch pointer-coarse:gap-0 pointer-coarse:leading-tight">
        {time}{" "}
        <span title={item.title} className={cn("truncate", name)}>
          {item.title}
        </span>
        {hidden}
      </span>
    </>
  )
}

const SHAPES: Record<Shape, string> = {
  line: "flex h-[calc(100%-2px)] w-full items-center gap-1.5 rounded-md px-1 text-xs hover:bg-muted",
  box: "relative flex size-full gap-x-1.5 overflow-hidden rounded-md bg-[color-mix(in_oklab,var(--event)_12%,var(--card))] ps-3 pe-1.5 text-xs hover:bg-[color-mix(in_oklab,var(--event)_18%,var(--card))]",
  row: "flex min-h-11 w-full gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-muted",
}

const shapeOf = (item: Item, shape: Shape) =>
  cn(SHAPES[shape], shape === "box" && (item.length < 45 ? "items-center" : "flex-col py-[3px]"))

const colorOf = (item: Item) =>
  ({ "--event": item.color ?? "var(--primary)" }) as React.CSSProperties

/** An event. What is done to it reaches the calendar, which knows it by data-event. */
function EventButton({ item, shape }: { item: Item; shape: Shape }) {
  const { held, airborne, saving, moves, opens, hintId } = useCalendar()
  const movable = moves && !item.fixed
  const Tag = movable || opens ? "button" : "div"
  return (
    <Tag
      type={Tag === "button" ? "button" : undefined}
      // In the grid the arrow keys reach it.
      tabIndex={shape === "row" && Tag === "button" ? 0 : -1}
      data-event={item.id}
      data-in={item.day}
      data-shape={shape}
      aria-busy={saving.includes(item.id) || undefined}
      aria-describedby={movable ? hintId : undefined}
      style={colorOf(item)}
      className={cn(
        "min-w-0 text-start select-none [-webkit-touch-callout:none]",
        shapeOf(item, shape),
        opens ? "cursor-pointer" : movable ? "cursor-grab" : "cursor-default",
        shape === "row" && "transition-opacity",
        airborne?.id === item.id && (held ? "cursor-grabbing opacity-40" : "opacity-0"),
        ring
      )}
    >
      <EventFace item={item} shape={shape} />
    </Tag>
  )
}

/** What is planned on one day, as a list. */
function DayList({ day }: { day: string }) {
  const { eventsOn } = useCalendar()
  const reduce = useReducedMotion()
  const items = eventsOn(day)
  if (!items.length) {
    return <p className="px-2 py-3 text-sm text-muted-foreground">Nothing planned.</p>
  }
  return (
    <ul>
      {items.map((item) => (
        <motion.li key={item.id} layout="position" transition={reduce ? INSTANT : SPRING}>
          <EventButton item={item} shape="row" />
        </motion.li>
      ))}
    </ul>
  )
}

const SLIDE = {
  enter: (way: number) => ({ x: `${way * 100}%` }),
  stay: { x: "0%" },
  leave: (way: number) => ({ x: `${way * -100}%` }),
}

/** A page of days, which slides in and out. */
function Page({
  way,
  className,
  ...props
}: { way: number } & React.ComponentProps<typeof motion.div>) {
  const reduce = useReducedMotion()
  const present = useIsPresent()
  return (
    <motion.div
      data-page=""
      inert={!present}
      custom={way}
      variants={SLIDE}
      initial="enter"
      animate="stay"
      exit="leave"
      transition={reduce ? INSTANT : { duration: 0.45, ease: EASE }}
      // The line is between two pages, and shows as they slide.
      className={cn("min-w-0 shadow-[1px_0_var(--border)] [grid-area:1/1]", className)}
      {...props}
    />
  )
}

/** The number of a day, in a circle when it is today, and on a phone when it is the chosen one. */
function DayNumber({ day, className }: { day: string; className?: string }) {
  const { date, today, text } = useCalendar()
  return (
    <time
      dateTime={day}
      suppressHydrationWarning
      className={cn(
        "grid h-6 place-items-center rounded-full px-1 text-xs tabular-nums @max-2xl:size-8 @max-2xl:text-sm",
        day === today &&
          "min-w-6 font-semibold text-primary @2xl:bg-primary @2xl:text-primary-foreground",
        day === date &&
          (day === today
            ? "@max-2xl:bg-primary @max-2xl:text-primary-foreground"
            : "@max-2xl:bg-foreground @max-2xl:font-semibold @max-2xl:text-background"),
        className
      )}
    >
      {text.number(day)}
    </time>
  )
}

/** On a phone, a dot for each event of a day. */
function Marks({ day }: { day: string }) {
  const { eventsOn } = useCalendar()
  return (
    <span aria-hidden className="flex h-1.5 justify-center gap-0.5 @2xl:hidden">
      {eventsOn(day)
        .slice(0, 4)
        .map((item) => (
          <span
            key={item.id}
            style={colorOf(item)}
            className="size-1.5 rounded-full bg-(--event)"
          />
        ))}
    </span>
  )
}

function AddButton({ day, className }: { day: string; className?: string }) {
  const { text } = useCalendar()
  return (
    <button
      type="button"
      tabIndex={-1}
      data-add={day}
      data-in={day}
      aria-label={`Add on ${text.date(day)}`}
      suppressHydrationWarning
      className={cn(quietButton, className)}
    >
      <Icon name="plus" className="size-3.5" />
    </button>
  )
}

/** What a day's cell has in both views. */
function useDay(day: string) {
  const { date, today, text, eventsOn } = useCalendar()
  const items = eventsOn(day)
  const count =
    items.length === 0 ? "nothing planned" : items.length === 1 ? "1 event" : `${items.length} events`
  return {
    items,
    cell: {
      role: "gridcell",
      "data-day": day,
      tabIndex: day === date ? 0 : -1,
      "aria-label": `${text.date(day)}, ${count}`,
      "aria-current": day === today ? "date" : undefined,
      "aria-selected": day === date,
      suppressHydrationWarning: true,
    },
  } as const
}

const cellRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"

// ─── The month ───────────────────────────────────────────────────────────────

/** How many lines a day has room for. */
function useFit(body: React.RefObject<HTMLElement | null>, weeks: number) {
  const [room, setRoom] = React.useState<{ height: number; line: number } | null>(null)
  React.useEffect(() => {
    const element = body.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const height = element.clientHeight / rem
      const line = window.matchMedia("(pointer: coarse)").matches ? LINE.coarse : LINE.fine
      setRoom((room) => (room?.height === height && room.line === line ? room : { height, line }))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [body])
  return room
    ? Math.max(1, Math.floor((room.height / weeks - ABOVE) / room.line))
    : (FIT[weeks] ?? 3)
}

function MonthDay({
  day,
  outside,
  fit,
  opened,
}: {
  day: string
  /** In another month. */
  outside: boolean
  fit: number
  /** Whether all of its events are open in a panel. */
  opened: boolean
}) {
  const { text, held, adds } = useCalendar()
  const reduce = useReducedMotion()
  const { items, cell } = useDay(day)
  const shown = items.length > fit ? items.slice(0, fit - 1) : items
  const rest = items.length - shown.length
  const line = (index: number) => ({
    initial: false as const,
    animate: { y: `${index * 100}%` },
    transition: reduce ? INSTANT : SPRING,
    className: "absolute inset-x-0 top-0 h-6.5 pointer-coarse:h-11.5",
  })

  return (
    <div
      {...cell}
      className={cn(
        "group/day relative flex min-w-0 flex-col overflow-clip @2xl:border-e @2xl:last:border-e-0",
        "@max-2xl:cursor-pointer @max-2xl:items-center @max-2xl:justify-center @max-2xl:gap-0.5 @max-2xl:rounded-xl",
        outside && "text-muted-foreground @2xl:bg-muted/40",
        held?.day === day && "bg-primary/5 ring-2 ring-primary/60 ring-inset",
        cellRing
      )}
    >
      <div className="flex shrink-0 @2xl:px-1 @2xl:pt-1">
        <DayNumber day={day} />
      </div>
      <Marks day={day} />
      <div data-lines="" className="relative mx-1 mt-1 flex-1 @max-2xl:hidden">
        {items.length ? (
          <ul>
            {shown.map((item, index) => (
              // Moved, it is another one, which is where it belongs from the start.
              <motion.li key={`${item.id} ${item.at}`} {...line(index)}>
                <EventButton item={item} shape="line" />
              </motion.li>
            ))}
            {rest > 0 ? (
              <motion.li key="more" {...line(shown.length)}>
                <button
                  type="button"
                  tabIndex={-1}
                  data-more={day}
                  data-in={day}
                  aria-haspopup="dialog"
                  aria-expanded={opened}
                  className={cn(
                    SHAPES.line,
                    "font-medium text-muted-foreground transition-colors hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
                    ring
                  )}
                >
                  {rest} more
                  <span suppressHydrationWarning className="sr-only">
                    {" "}
                    on {text.date(day)}
                  </span>
                </button>
              </motion.li>
            ) : null}
          </ul>
        ) : null}
      </div>
      {adds && !held ? (
        <AddButton
          day={day}
          className="absolute end-1 top-1 opacity-0 group-hover/day:opacity-100 pointer-coarse:group-aria-selected/day:opacity-100 @max-2xl:hidden"
        />
      ) : null}
    </div>
  )
}

function Month({
  days,
  page,
  way,
  titleId,
  opened,
}: {
  days: string[]
  page: string
  way: number
  titleId: string
  /** The day whose events are open in a panel. */
  opened: string | undefined
}) {
  const { text } = useCalendar()
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const weeks = Array.from({ length: days.length / 7 }, (_, index) =>
    days.slice(index * 7, index * 7 + 7)
  )
  const fit = useFit(bodyRef, weeks.length)

  return (
    <div
      role="grid"
      aria-labelledby={titleId}
      className="flex min-h-0 flex-col select-none @max-2xl:px-2 @2xl:flex-[1_1_38rem] @2xl:border-t pointer-coarse:@2xl:flex-[1_1_56rem]"
    >
      <div role="row" className="grid h-8 shrink-0 grid-cols-7 items-center @2xl:border-b">
        {days.slice(0, 7).map((day) => (
          <div
            key={day}
            role="columnheader"
            className="text-xs font-medium text-muted-foreground @max-2xl:text-center @2xl:px-2"
          >
            <span suppressHydrationWarning className="sr-only">
              {text.weekday(day)}
            </span>
            <span aria-hidden suppressHydrationWarning className="@2xl:hidden">
              {text.narrowWeekday(day)}
            </span>
            <span aria-hidden suppressHydrationWarning className="@max-2xl:hidden">
              {text.shortWeekday(day)}
            </span>
          </div>
        ))}
      </div>
      <div
        ref={bodyRef}
        className="relative grid min-h-0 grid-rows-[minmax(0,1fr)] overflow-clip @max-2xl:h-78 @2xl:flex-1"
      >
        <AnimatePresence initial={false} custom={way}>
          <Page
            key={page}
            way={way}
            role="rowgroup"
            className="grid min-h-0"
            style={{ gridTemplateRows: `repeat(${weeks.length}, minmax(0, 1fr))` }}
          >
            {weeks.map((week) => (
              <div
                key={week[0]}
                role="row"
                className="grid min-h-0 grid-cols-7 @2xl:border-b @2xl:last:border-b-0"
              >
                {week.map((day) => (
                  <MonthDay
                    key={day}
                    day={day}
                    outside={!day.startsWith(page)}
                    fit={fit}
                    opened={opened === day}
                  />
                ))}
              </div>
            ))}
          </Page>
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── The week ────────────────────────────────────────────────────────────────

const HOURS = Array.from({ length: 23 }, (_, index) => index + 1)

/** How tall this many minutes are. */
const tall = (minutes: number) => `calc(var(--hour) * ${minutes / 60})`

/** How many minutes an event takes up in its day, which ends at midnight. */
const drawnLength = (length: number, start: number) =>
  Math.min(Math.max(length, SHORTEST), 1440 - start)

function WeekDay({ day, now }: { day: string; now: number | undefined }) {
  const { date, text, held, airborne, adds } = useCalendar()
  const reduce = useReducedMotion()
  const { items, cell } = useDay(day)
  // Where the mouse is, in minutes after midnight, while there is nothing under it.
  const [slot, setSlot] = React.useState<number | null>(null)
  const places = sideBySide(items)

  return (
    <div
      {...cell}
      data-hours=""
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        const free = adds && event.pointerType === "mouse" && event.target === event.currentTarget
        setSlot(free ? Math.floor(((event.clientY - box.top) / box.height) * 48) * 30 : null)
      }}
      onPointerLeave={() => setSlot(null)}
      className={cn(
        "relative min-w-0 border-s",
        day !== date && "@max-2xl:hidden",
        cellRing
      )}
    >
      {slot !== null && !held ? (
        <span
          aria-hidden
          style={{ top: tall(slot), height: tall(30) }}
          className="pointer-events-none absolute inset-x-0.5 flex items-center gap-1 rounded-md bg-muted px-1.5 text-xs text-muted-foreground tabular-nums"
        >
          <Icon name="plus" className="size-3" />
          {text.clock(slot)}
        </span>
      ) : null}
      {held?.day === day && airborne ? (
        <span
          aria-hidden
          style={{ top: tall(held.minutes), height: tall(drawnLength(airborne.length, held.minutes)) }}
          className="pointer-events-none absolute inset-x-0.5 rounded-md bg-primary/10 ring-2 ring-primary/60 ring-inset"
        />
      ) : null}
      {items.map((item) => {
        const { lane = 0, lanes = 1 } = places.get(item.id) ?? {}
        return (
          // Moved, it is another one, which is where it belongs from the start.
          <motion.div
            key={`${item.id} ${item.at}`}
            initial={false}
            animate={{ insetInlineStart: `${(lane / lanes) * 100}%`, width: `${100 / lanes}%` }}
            transition={reduce ? INSTANT : SPRING}
            style={{ top: tall(item.minutes), height: tall(drawnLength(item.length, item.minutes)) }}
            className="@container/event absolute p-px ps-0.5"
          >
            <EventButton item={item} shape="box" />
          </motion.div>
        )
      })}
      {now === undefined ? null : (
        <span
          aria-hidden
          style={{ top: tall(now) }}
          className="pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-primary before:absolute before:-start-1 before:top-1/2 before:size-2 before:-translate-y-1/2 before:rounded-full before:bg-primary"
        />
      )}
    </div>
  )
}

/** The heading of a day's column. On a phone there is one column, and these choose it. */
function WeekHead({ day }: { day: string }) {
  const { today, text, held, adds } = useCalendar()
  return (
    <div
      role="columnheader"
      data-day={day}
      aria-label={text.date(day)}
      suppressHydrationWarning
      className={cn(
        "group/head flex min-w-0 items-center gap-1 @2xl:h-10 @2xl:ps-2",
        "@max-2xl:cursor-pointer @max-2xl:flex-col @max-2xl:gap-0.5 @max-2xl:rounded-xl @max-2xl:py-2",
        held?.day === day && "@max-2xl:bg-primary/5 @max-2xl:ring-2 @max-2xl:ring-primary/60 @max-2xl:ring-inset"
      )}
    >
      <span
        aria-hidden
        suppressHydrationWarning
        className="text-xs font-medium text-muted-foreground @2xl:hidden"
      >
        {text.narrowWeekday(day)}
      </span>
      <span
        aria-hidden
        suppressHydrationWarning
        className="text-xs font-medium text-muted-foreground @max-2xl:hidden"
      >
        {text.shortWeekday(day)}
      </span>
      <span aria-hidden>
        <DayNumber day={day} className={cn(day !== today && "@2xl:px-0 @2xl:font-medium")} />
      </span>
      <Marks day={day} />
      {adds && !held ? (
        <AddButton
          day={day}
          className="ms-auto me-1 opacity-0 group-hover/head:opacity-100 @max-2xl:hidden"
        />
      ) : null}
    </div>
  )
}

function Week({
  days,
  page,
  way,
  now,
  titleId,
}: {
  days: string[]
  page: string
  way: number
  now: Wall | null
  titleId: string
}) {
  const { date, today, text, held, airborne } = useCalendar()
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  // The static HTML cannot be scrolled, so it leaves out the hours before the first one instead.
  const ready = React.useSyncExternalStore(subscribeNothing, () => true, () => false)
  React.useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const body = bodyRef.current
    if (ready && scroller && body) scroller.scrollTop = (body.offsetHeight / 24) * MORNING - 8
  }, [ready])

  return (
    <div
      ref={scrollerRef}
      data-hours-scroller=""
      className="min-h-0 scroll-pt-14 overflow-y-auto border-t [--hour:3.5rem] @max-2xl:h-120 @max-2xl:scroll-pt-24 @2xl:flex-[1_1_38rem] pointer-coarse:[--hour:4.5rem]"
    >
      <div role="grid" aria-labelledby={titleId} className="select-none">
        <div data-hours-head="" className="sticky top-0 z-30 flex border-b bg-card">
          <div
            aria-hidden
            suppressHydrationWarning
            className="flex w-16 shrink-0 items-center justify-end pe-2 text-[0.6875rem] text-muted-foreground @max-2xl:hidden"
          >
            {text.zone(date)}
          </div>
          <div className="relative grid min-w-0 flex-1 overflow-clip">
            <AnimatePresence initial={false} custom={way}>
              <Page key={page} way={way} role="row" className="grid grid-cols-7 @max-2xl:px-2">
                {days.map((day) => (
                  <WeekHead key={day} day={day} />
                ))}
              </Page>
            </AnimatePresence>
          </div>
        </div>
        <div
          ref={bodyRef}
          className="relative flex h-[calc(var(--hour)*24)]"
          style={ready ? undefined : { marginTop: `calc(var(--hour) * -${MORNING} + 8px)` }}
        >
          <div aria-hidden className="relative w-16 shrink-0">
            {HOURS.map((hour) => (
              <span
                key={hour}
                suppressHydrationWarning
                style={{ top: tall(hour * 60) }}
                className="absolute end-2 -translate-y-1/2 text-[0.6875rem] whitespace-nowrap text-muted-foreground tabular-nums"
              >
                {text.clock(hour * 60)}
              </span>
            ))}
            {held?.day && airborne ? (
              <span
                style={{ top: tall(held.minutes) }}
                className="absolute end-2 -translate-y-1/2 bg-card text-[0.6875rem] font-medium whitespace-nowrap text-primary tabular-nums"
              >
                {text.time(airborne)}
              </span>
            ) : null}
          </div>
          <div className="relative grid min-w-0 flex-1 overflow-clip">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {HOURS.map((hour) => (
                <span
                  key={hour}
                  style={{ top: tall(hour * 60) }}
                  className="absolute inset-x-0 border-t"
                />
              ))}
            </div>
            <AnimatePresence initial={false} custom={way}>
              <Page key={page} way={way} role="row" className="relative grid @2xl:grid-cols-7">
                {days.map((day) => (
                  <WeekDay
                    key={day}
                    day={day}
                    now={now && day === today ? now.minutes : undefined}
                  />
                ))}
              </Page>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── The calendar ────────────────────────────────────────────────────────────

/** The event in the air, in the top layer, where nothing clips it. The calendar says where it is. */
function Airborne({
  item,
  shape,
  lifted,
  boxRef,
}: {
  item: Item
  shape: Shape
  lifted: boolean
  boxRef: React.RefObject<HTMLDivElement | null>
}) {
  const reduce = useReducedMotion()
  React.useLayoutEffect(() => {
    const element = boxRef.current
    if (element && typeof element.showPopover === "function") element.showPopover()
  }, [boxRef])
  return (
    <div
      ref={boxRef}
      aria-hidden
      popover="manual"
      // From the left whichever way text runs. A class would be turned round by shadcn's CLI.
      style={{ left: 0, right: "auto" }}
      className={cn(
        "pointer-events-none fixed top-0 bottom-auto m-0 overflow-visible border-0 bg-transparent p-0 text-card-foreground",
        lifted && "transition-[width,height] duration-150 motion-reduce:transition-none",
        shape === "box" && "@container/event"
      )}
    >
      <motion.div
        initial={{ scale: 1 }}
        animate={{ scale: lifted && !reduce ? 1.03 : 1 }}
        transition={SPRING}
        style={colorOf(item)}
        className={cn(
          shapeOf(item, shape),
          "ring-1 transition-shadow duration-200",
          shape === "line" && "h-full bg-card",
          lifted ? "shadow-lg ring-foreground/10" : "ring-transparent"
        )}
      >
        <EventFace item={item} shape={shape} />
      </motion.div>
    </div>
  )
}

/**
 * A calendar of what is planned, by month and by week, where things are dragged to another day or
 * time. What is dropped springs into place and the events around it make room. The keyboard does all
 * of it too: arrows move between days, Space picks an event up, and each step is read out. On a
 * phone the month is marks over a list of the chosen day, and the week is one day at a time.
 */
export function EventCalendar({
  events,
  defaultDate,
  date: givenDate,
  onDateChange,
  view: givenView,
  defaultView = "month",
  onViewChange,
  today: givenToday,
  timeZone = "UTC",
  locale = "en-US",
  weekStartsOn = 0,
  onEventMove,
  onEventClick,
  onAdd,
  className,
  ...props
}: EventCalendarProps) {
  const id = React.useId()
  const titleId = `${id}title`
  const hintId = `${id}hint`
  const reduce = useReducedMotion() ?? false
  const rootRef = React.useRef<HTMLDivElement>(null)

  // What shows.
  const [ownDate, setOwnDate] = React.useState(defaultDate)
  const [ownView, setOwnView] = React.useState(defaultView)
  const date = (givenDate ?? ownDate).slice(0, 10)
  const view = givenView ?? ownView
  const days = daysOf(view, date, weekStartsOn)
  const first = days[0] ?? date
  const last = days[days.length - 1] ?? date
  const page = view === "month" ? date.slice(0, 7) : first
  const text = React.useMemo(() => formatsFor(locale, timeZone), [locale, timeZone])
  const minute = React.useSyncExternalStore(everyMinute, readMinute, noMinute)
  const now = minute === null ? null : wallAt(minute * MINUTE, timeZone)
  const today = givenToday ?? now?.day

  // Which way the page turned last: 1 to a later one, which comes in from the end.
  const [turned, setTurned] = React.useState({ view, page, way: 1 })
  if (turned.view !== view || turned.page !== page) {
    setTurned({ view, page, way: page < turned.page ? -1 : 1 })
  }
  const [rtl, setRtl] = React.useState(false)
  const way = rtl ? -turned.way : turned.way

  // The events, with what has been moved here. Once the app moves one itself, that is where it is.
  const [moves, setMoves] = React.useState<Moves>({})
  const [saving, setSaving] = React.useState<string[]>([])
  const [known, setKnown] = React.useState(events)
  if (known !== events) {
    setKnown(events)
    const left = Object.entries(moves).filter(([id, { from }]) =>
      events.some((event) => event.id === id && startOf(event) === from)
    )
    if (left.length < Object.keys(moves).length) setMoves(Object.fromEntries(left))
  }
  const items = React.useMemo(
    () => readEvents(events, moves, timeZone),
    [events, moves, timeZone]
  )
  const byDay = React.useMemo(() => {
    const byDay = new Map<string, Item[]>()
    for (const item of items) byDay.set(item.day, [...(byDay.get(item.day) ?? []), item])
    return byDay
  }, [items])
  const find = (id: string | undefined) => items.find((item) => item.id === id)
  const canMove = (item: Item) => Boolean(onEventMove) && !item.fixed && !saving.includes(item.id)
  const itemAt = (item: Item, at: number): Item => ({ ...item, ...wallAt(at, timeZone), at })
  const when = (item: Item) => `${text.date(item.day)}, ${text.time(item)}`

  // What is open, in the air and said.
  const [opened, setOpened] = React.useState<{ day: string; anchor: HTMLElement } | null>(null)
  const [held, setHeld] = React.useState<Held | null>(null)
  const [ghost, setGhost] = React.useState<{ id: string; shape: "line" | "box" } | null>(null)
  const [notice, setNotice] = React.useState("")
  const [said, setSaid] = React.useState({ text: "", turn: 0 })
  // A new turn each time, so that the same words are read out again.
  const say = (text: string) => setSaid(({ turn }) => ({ text, turn: turn + 1 }))
  const heldItem = find(held?.id)
  const airborne =
    heldItem && held?.day
      ? itemAt(heldItem, instantAt({ day: held.day, minutes: held.minutes }, timeZone))
      : find(ghost?.id)

  const press = React.useRef<Press | null>(null)
  // The same as held, but as it is by now rather than as it was drawn last.
  const holding = React.useRef<Held | null>(null)
  const ghostRef = React.useRef<HTMLDivElement>(null)
  const ghostBox = React.useRef<Box>({ x: 0, y: 0, width: 0, height: 0 })
  const flight = React.useRef<{ stop: () => void } | null>(null)
  // Whether the click that comes next is only the end of a drag.
  const dragged = React.useRef(false)
  // What gets focus once it is there: an event, or else its day.
  const wanted = React.useRef<{ event?: string; day: string } | null>(null)
  // Whether what the keys hold has somewhere else to be.
  const hovering = React.useRef(false)

  // ── Getting about

  function goTo(day: string) {
    if (rootRef.current) setRtl(getComputedStyle(rootRef.current).direction === "rtl")
    if (givenDate === undefined) setOwnDate(day)
    if (day !== date) onDateChange?.(day)
  }

  const pagesFrom = (day: string, count: number) =>
    view === "month" ? addMonths(day, count) : addDays(day, count * 7)

  const turn = (count: number) => goTo(pagesFrom(date, count))

  function changeView(next: View) {
    if (givenView === undefined) setOwnView(next)
    onViewChange?.(next)
  }

  // ── Finding what is drawn

  const drawn = (selector: string) =>
    [...(rootRef.current?.querySelectorAll<HTMLElement>(selector) ?? [])].filter(isShown)
  const cellOf = (day: string) => drawn("[role=gridcell]").find((cell) => cell.dataset.day === day)
  const eventOf = (id: string) =>
    drawn("[data-event]").find(
      (event) => event.dataset.event === id && !event.closest("[popover]")
    )
  /** Whether the month shows its list, as it does on a phone. */
  const hasList = () => drawn("[data-list]").length > 0

  /**
   * Where an event is on screen, or what stands for it there, which it fades into: "2 more" on its
   * day, on a phone the day itself, or the edge of the hours that it is scrolled past.
   */
  function placeOf(id: string, day: string): { box: Box; fade: boolean } | null {
    const event = eventOf(id)
    if (event && event.dataset.shape !== "row") {
      const box = boxOf(event)
      const hours = event.closest("[data-hours-scroller]")?.getBoundingClientRect()
      const hidden = hours && (box.y + box.height < hours.top || box.y > hours.bottom)
      if (!hidden) return { box, fade: false }
      return { box: { ...box, y: clamp(box.y, hours.top, hours.bottom - box.height) }, fade: true }
    }
    const other =
      event ??
      drawn("[data-more]").find((more) => more.dataset.more === day) ??
      drawn("[data-day]").find((each) => each.dataset.day === day)
    if (!other) return null
    const { x, y, width, height } = boxOf(other)
    const size = event ? ghostBox.current : { width: Math.min(width, 48), height: 24 }
    return {
      box: {
        ...size,
        x: event ? x + 8 : x + (width - size.width) / 2,
        y: y + (height - size.height) / 2,
      },
      fade: true,
    }
  }

  /** Where an event held by the keys hovers: over its time in the week, over the day in the month. */
  function hoverBox({ id, day, minutes }: Held): Box | null {
    const cell = day ? cellOf(day) : undefined
    if (!cell) return null
    const box = boxOf(cell)
    const { width, height } = ghostBox.current
    if (cell.dataset.hours !== undefined) {
      const length = drawnLength(find(id)?.length ?? 60, minutes)
      return {
        x: box.x + 3,
        y: box.y + (minutes / 1440) * box.height,
        width: box.width - 4,
        height: (length / 1440) * box.height,
      }
    }
    const lines = cell.querySelector("[data-lines]")
    if (lines && isShown(lines)) return { ...boxOf(lines), height }
    const right = document.documentElement.clientWidth - width - 8
    return { x: clamp(box.x + (box.width - width) / 2, 8, right), y: box.y - height, width, height }
  }

  // ── In the air

  function hold(next: Held | null) {
    holding.current = next
    setHeld(next)
  }

  function put(box: Box, opacity = 1) {
    ghostBox.current = box
    const element = ghostRef.current
    if (!element) return
    element.style.translate = `${box.x}px ${box.y}px`
    element.style.width = `${box.width}px`
    element.style.height = `${box.height}px`
    element.style.opacity = `${opacity}`
  }

  function fly(to: Box, fade: boolean, landed?: () => void) {
    flight.current?.stop()
    if (reduce) {
      put(to)
      landed?.()
      return
    }
    const from = ghostBox.current
    flight.current = animate(0, 1, {
      ...SPRING,
      onUpdate: (progress) =>
        put(
          {
            x: mix(from.x, to.x, progress),
            y: mix(from.y, to.y, progress),
            width: mix(from.width, to.width, progress),
            height: mix(from.height, to.height, progress),
          },
          fade ? clamp(1 - progress, 0, 1) : 1
        ),
      onComplete: landed,
    })
  }

  /** Brings what is in the air down to where its event is now. */
  function land(id: string, day: string) {
    const place = placeOf(id, day)
    if (place) fly(place.box, place.fade, () => setGhost(null))
    else setGhost(null)
  }

  function pickUp(item: Item, shape: "line" | "box", box: Box, by: Held["by"]) {
    flight.current?.stop()
    flushSync(() => {
      hold({ id: item.id, by, day: item.day, minutes: item.minutes })
      setGhost({ id: item.id, shape })
      setNotice("")
    })
    put(box)
  }

  function putBack() {
    const before = holding.current
    if (!before) return
    const item = find(before.id)
    if (before.by === "keys" && item) {
      wanted.current = { event: item.id, day: item.day }
      say(`${item.title} is back on ${when(item)}.`)
      if (!cellOf(item.day)) goTo(item.day)
    }
    flushSync(() => hold(null))
    if (item) land(item.id, item.day)
    else setGhost(null)
  }

  function drop() {
    const before = holding.current
    const item = find(before?.id)
    if (!before?.day || !item) return putBack()
    const same = before.day === item.day && before.minutes === item.minutes
    const to = same ? item.at : instantAt({ day: before.day, minutes: before.minutes }, timeZone)
    if (to === item.at) return putBack()

    const moved = itemAt(item, to)
    if (before.by === "keys") wanted.current = { event: item.id, day: moved.day }
    flushSync(() => {
      hold(null)
      setOpened(null)
      setMoves((moves) => ({ ...moves, [item.id]: { from: startOf(item), to } }))
      say(`${item.title} moved to ${when(moved)}.`)
      // On a phone the list is of one day, so the keys take it along.
      if (before.by === "keys" && hasList()) goTo(moved.day)
    })
    land(item.id, moved.day)
    save(item, moved)
  }

  function save(before: Item, after: Item) {
    const failed = () => latest.current.fail(before, after)
    try {
      const result = onEventMove?.(before.id, new Date(after.at).toISOString().replace(".000", ""))
      if (!isPromise(result)) return
      setSaving((saving) => [...saving, before.id])
      result.then(() => setSaving((saving) => saving.filter((id) => id !== before.id)), failed)
    } catch {
      failed()
    }
  }

  /** The app would not have it, so the event goes back, and the calendar says so. */
  function fail(before: Item, after: Item) {
    const from = placeOf(before.id, after.day)
    const flies = from && !from.fade && !holding.current
    const given = events.find((event) => event.id === before.id)
    const words = `“${before.title}” could not be moved. It is back on ${when(before)}.`
    if (eventOf(before.id) === document.activeElement) {
      wanted.current = { event: before.id, day: before.day }
    }
    flushSync(() => {
      setSaving((saving) => saving.filter((id) => id !== before.id))
      setMoves((moves) => {
        const others = Object.entries(moves).filter(([id]) => id !== before.id)
        // An app whose own events have the new time already is overruled until it changes them.
        const back = given && startOf(given) === after.at ? { from: after.at, to: before.at } : null
        return { ...Object.fromEntries(others), ...(back && { [before.id]: back }) }
      })
      setNotice(words)
      say(words)
      if (flies) setGhost({ id: before.id, shape: view === "month" ? "line" : "box" })
    })
    if (!flies) return
    put(from.box)
    land(before.id, before.day)
  }

  // ── By pointer

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    wanted.current = null
    dragged.current = false
    if (holding.current?.by === "keys") putBack()
    const source = (event.target as Element).closest<HTMLElement>("[data-event]")
    const item = find(source?.dataset.event)
    if (!source || !item || !canMove(item) || press.current || holding.current) return
    if (!event.isPrimary || event.button !== 0) return
    const touch = event.pointerType !== "mouse"
    const listening = new AbortController()
    const { signal } = listening
    press.current = {
      item,
      source,
      shape: source.dataset.shape as Shape,
      box: boxOf(source),
      pointerId: event.pointerId,
      touch,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      lifted: false,
      moved: false,
      small: false,
      resting: touch ? window.setTimeout(() => latest.current.lift(), HOLD) : undefined,
      listening,
    }
    window.addEventListener("pointermove", (event) => latest.current.track(event), { signal })
    window.addEventListener("pointerup", (event) => latest.current.release(event), { signal })
    window.addEventListener("pointercancel", (event) => latest.current.release(event), { signal })
    window.addEventListener("keydown", (event) => latest.current.giveUp(event), {
      signal,
      capture: true,
    })
  }

  function endPress() {
    const done = press.current
    press.current = null
    if (!done) return
    window.clearTimeout(done.resting)
    window.clearTimeout(done.turning)
    done.listening.abort()
  }

  /** Where a press has carried its event. */
  function carried({ shape, small, box, touch, startX, startY, x, y }: Press): Box {
    if (shape !== "row" && !small) return { ...box, x: box.x + x - startX, y: box.y + y - startY }
    // Too big to aim with, it goes as something smaller, and clear of a finger, which would hide it.
    return touch
      ? { x: x - 80, y: y - 84, width: 160, height: 44 }
      : { x: x - 16, y: y - 16, width: 176, height: 32 }
  }

  function lift() {
    const pressed = press.current
    if (!pressed) return
    pressed.lifted = true
    // A touch stays with what it began on by itself. A mouse has to be kept, also outside the window.
    if (!pressed.touch) pressed.source.setPointerCapture(pressed.pointerId)
    pickUp(pressed.item, pressed.shape === "box" ? "box" : "line", carried(pressed), "pointer")
    const scroll = () => {
      if (press.current !== pressed) return
      if (scrollUnder(pressed)) latest.current.aim()
      requestAnimationFrame(scroll)
    }
    requestAnimationFrame(scroll)
  }

  function track(event: PointerEvent) {
    const pressed = press.current
    if (!pressed || event.pointerId !== pressed.pointerId) return
    // Let go where nothing heard of it, such as in the menu of a right click.
    if (!pressed.touch && event.buttons === 0) {
      endPress()
      putBack()
      return
    }
    pressed.x = event.clientX
    pressed.y = event.clientY
    const far = Math.hypot(pressed.x - pressed.startX, pressed.y - pressed.startY)
    if (!pressed.lifted) {
      // A finger that moves before it has rested long enough scrolls the page.
      if (pressed.touch) {
        if (far > STRAY) endPress()
        return
      }
      if (far < SLOP) return
      lift()
    }
    if (far >= SLOP) pressed.moved = true
    put(carried(pressed))
    latest.current.aim()
  }

  /** Works out where the event would land. */
  function aim() {
    const pressed = press.current
    const before = holding.current
    if (!pressed?.lifted || !before) return
    const under = document.elementFromPoint(pressed.x, pressed.y)
    const inside = under && rootRef.current?.contains(under) ? under : null

    // Held over the button to another page, it turns. Not by a finger: browsers drop a touch along
    // with the element it began on.
    const button = pressed.touch ? null : inside?.closest<HTMLElement>("[data-turn]")
    if (!button) {
      window.clearTimeout(pressed.turning)
      pressed.turning = undefined
    } else if (pressed.turning === undefined) {
      pressed.turning = window.setTimeout(() => {
        pressed.turning = undefined
        latest.current.turn(Number(button.dataset.turn))
        latest.current.aim()
      }, TURN)
    }

    const cell = inside?.closest<HTMLElement>("[data-day]")
    const day = cell?.dataset.day ?? null
    const small = pressed.touch && cell?.getAttribute("role") === "columnheader"
    if (pressed.small !== small) {
      pressed.small = small
      put(carried(pressed))
    }
    let { minutes } = pressed.item
    if (cell?.dataset.hours !== undefined) {
      const column = cell.getBoundingClientRect()
      const at = ((carried(pressed).y - column.top) / column.height) * 1440
      minutes = clamp(Math.round(at / STEP) * STEP, 0, 1440 - STEP)
    }
    if (before.day !== day || before.minutes !== minutes) hold({ ...before, day, minutes })
  }

  /** Scrolls what the pointer is at the edge of, and says whether it did. */
  function scrollUnder({ x, y }: Press) {
    let scrolled = false
    const pull = (scroller: Element, top: number, bottom: number) => {
      const up = clamp((top + EDGE - y) / EDGE, 0, 1)
      const down = clamp((y - bottom + EDGE) / EDGE, 0, 1)
      if (up === down) return
      const before = scroller.scrollTop
      scroller.scrollTop += (down - up) * 14
      scrolled ||= scroller.scrollTop !== before
    }
    const [hours] = drawn("[data-hours-scroller]")
    const [head] = drawn("[data-hours-head]")
    if (hours && head) {
      // The days above the hours are for dropping on.
      const box = hours.getBoundingClientRect()
      const top = head.getBoundingClientRect().bottom
      if (x > box.left && x < box.right && y > top && y < box.bottom + EDGE) pull(hours, top, box.bottom)
    }
    let outer = rootRef.current?.parentElement
    for (; outer && outer !== document.body; outer = outer.parentElement) {
      if (outer.scrollHeight <= outer.clientHeight) continue
      if (!/auto|scroll/.test(getComputedStyle(outer).overflowY)) continue
      const { top, bottom } = outer.getBoundingClientRect()
      pull(outer, top, bottom)
    }
    pull(document.documentElement, 0, window.innerHeight)
    return scrolled
  }

  function release(event: PointerEvent) {
    const done = press.current
    if (!done || event.pointerId !== done.pointerId) return
    endPress()
    if (!done.lifted) return
    dragged.current = done.moved
    if (event.type === "pointercancel" || !done.moved) return putBack()
    const day = holding.current?.day
    if (day && done.source === document.activeElement) wanted.current = { event: done.item.id, day }
    drop()
  }

  /** Escape puts back what the pointer holds. */
  function giveUp(event: KeyboardEvent) {
    if (event.key !== "Escape" || !press.current?.lifted) return
    event.preventDefault()
    event.stopPropagation()
    dragged.current = true
    endPress()
    putBack()
  }

  function onClick(event: React.MouseEvent<HTMLDivElement>) {
    // One from the keyboard has no detail.
    if (dragged.current && event.detail > 0) {
      dragged.current = false
      return
    }
    const target = event.target as HTMLElement
    const button = target.closest<HTMLElement>("[data-event], [data-more], [data-add]")
    if (button) {
      const { event: id, more, add } = button.dataset
      if (more) setOpened(opened?.day === more ? null : { day: more, anchor: button })
      if (add) onAdd?.(add)
      if (id === undefined || !onEventClick) return
      // What it opens hands focus back to what had it, which a closed panel could not take.
      opened?.anchor.focus()
      setOpened(null)
      onEventClick(id)
      return
    }
    const cell = target.closest<HTMLElement>("[data-day]")
    const day = cell?.dataset.day
    if (!cell || !day) return
    // A day of another month turns to it only on a phone, where a tap is how a day is chosen.
    if (view === "week" || day.startsWith(page) || hasList()) goTo(day)
    if (onAdd && cell === target && cell.dataset.hours !== undefined) {
      const box = cell.getBoundingClientRect()
      onAdd(day, clockOf(Math.floor(((event.clientY - box.top) / box.height) * 48) * 30))
    }
  }

  // ── By keyboard

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (holding.current?.by === "keys") return onKeyHeld(event, holding.current)
    const { key } = event
    const target = event.target as HTMLElement
    const isDay = target.getAttribute("role") === "gridcell"
    const day = isDay ? target.dataset.day : target.dataset.in
    if (!day) return
    // The calendar has this key, and nothing around it does.
    const take = () => {
      event.preventDefault()
      event.stopPropagation()
    }
    // Its events, and then the button that adds one. In the panel of one day, those in the panel.
    const panel = target.closest("[popover]")
    const inDay = () => {
      const all = drawn("[data-in]").filter(
        (each) => each.dataset.in === day && each.closest("[popover]") === panel
      )
      return [...all.filter((each) => !each.dataset.add), ...all.filter((each) => each.dataset.add)]
    }

    if (isDay && (key === "Enter" || key === " ")) {
      take()
      inDay()[0]?.focus()
      return
    }
    if (key === " " && target.dataset.event !== undefined && onEventMove) {
      take()
      const item = find(target.dataset.event)
      if (item && !event.repeat) pickUpByKey(item, target)
      return
    }
    if (!isDay && (key === "ArrowUp" || key === "ArrowDown")) {
      take()
      const all = inDay()
      all[all.indexOf(target) + (key === "ArrowUp" ? -1 : 1)]?.focus()
      return
    }
    // The rest moves between days, which the panel has no part in.
    if (panel) return
    if (!isDay && key === "Escape") {
      take()
      cellOf(day)?.focus({ preventScroll: true })
      return
    }
    const ahead = getComputedStyle(target).direction === "rtl" ? -1 : 1
    const week = startOfWeek(day, weekStartsOn)
    const to: Record<string, string> = {
      ArrowLeft: addDays(day, -ahead),
      ArrowRight: addDays(day, ahead),
      Home: week,
      End: addDays(week, 6),
      PageUp: pagesFrom(day, -1),
      PageDown: pagesFrom(day, 1),
      // In the week these two scroll the hours.
      ...(view === "month" && { ArrowUp: addDays(day, -7), ArrowDown: addDays(day, 7) }),
    }
    const next = to[key]
    if (!next) return
    take()
    wanted.current = { day: next }
    goTo(next)
  }

  function pickUpByKey(item: Item, button: HTMLElement) {
    if (!canMove(item)) {
      say(`${item.title} ${item.fixed ? "cannot be moved" : "is being saved"}.`)
      return
    }
    const row = button.dataset.shape === "row"
    const box = boxOf(button)
    // Out of the panel of one day, focus goes to the day.
    if (button.closest("[popover]")) {
      wanted.current = { day: item.day }
      setOpened(null)
    }
    pickUp(
      item,
      button.dataset.shape === "box" ? "box" : "line",
      row ? { x: box.x + 8, y: box.y + 6, width: 176, height: 32 } : box,
      "keys"
    )
    say(
      `${item.title} picked up. Move it with the arrow keys, drop it with Enter, put it back with Escape.`
    )
  }

  function onKeyHeld(event: React.KeyboardEvent, before: Held) {
    const item = find(before.id)
    const { key } = event
    if (!item || !before.day || key === "Tab") return putBack()
    const ahead = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
    const month = view === "month"
    const byDays: Record<string, number> = {
      ArrowLeft: -ahead,
      ArrowRight: ahead,
      ...(month && { ArrowUp: -7, ArrowDown: 7 }),
    }
    const byMinutes: Record<string, number> = month ? {} : { ArrowUp: -STEP, ArrowDown: STEP }
    const byPages: Record<string, number> = { PageUp: -1, PageDown: 1 }
    const drops = key === "Enter" || key === " "
    const moves = key in byDays || key in byMinutes || key in byPages
    if (!drops && !moves && key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    if (key === "Escape") return putBack()
    if (drops) {
      // Not while the key that picked it up is still down.
      if (!event.repeat) drop()
      return
    }
    const day = addDays(pagesFrom(before.day, byPages[key] ?? 0), byDays[key] ?? 0)
    const minutes = clamp(before.minutes + (byMinutes[key] ?? 0), 0, 1440 - STEP)
    const landing = itemAt(item, instantAt({ day, minutes }, timeZone))
    hold({ ...before, day, minutes })
    say(month ? text.date(day) : when(landing))
    hovering.current = true
    if (cellOf(day)) return
    wanted.current = { day }
    goTo(day)
  }

  // ── After a render

  // What the listeners on the window call.
  const latest = React.useRef({ lift, track, aim, release, giveUp, turn, fail })
  React.useLayoutEffect(() => {
    latest.current = { lift, track, aim, release, giveUp, turn, fail }
  })

  // Focus goes where a key wants it, and an event in the air where the keys hold it, once it is there.
  React.useLayoutEffect(() => {
    if (wanted.current) {
      const { event, day } = wanted.current
      const element = (event !== undefined && eventOf(event)) || cellOf(day)
      if (element) {
        wanted.current = null
        element.focus({ preventScroll: element.dataset.hours !== undefined })
      }
    }
    if (!hovering.current || !holding.current) return
    hovering.current = false
    const [hours] = drawn("[data-hours-scroller]")
    const [head] = drawn("[data-hours-head]")
    let box = hoverBox(holding.current)
    if (box && hours && head) {
      const above = head.getBoundingClientRect().bottom + 8 - box.y
      const below = box.y + box.height + 8 - hours.getBoundingClientRect().bottom
      if (above > 0) hours.scrollTop -= above
      else if (below > 0) hours.scrollTop += Math.min(below, -above)
      box = hoverBox(holding.current)
    }
    if (box) fly(box, false)
  })

  React.useEffect(() => {
    const root = rootRef.current
    // A finger that holds an event moves it and not the page. React would listen too late for that.
    const keepStill = (event: TouchEvent) => {
      if (press.current?.lifted && event.cancelable) event.preventDefault()
    }
    root?.addEventListener("touchmove", keepStill, { passive: false })
    return () => root?.removeEventListener("touchmove", keepStill)
  }, [])

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(""), 8000)
    return () => window.clearTimeout(timer)
  }, [notice])

  // Next.js keeps a page that is left. On the way back nothing is open or in the air.
  React.useLayoutEffect(() => {
    const clear = () => {
      const pressed = press.current
      press.current = null
      holding.current = null
      window.clearTimeout(pressed?.resting)
      window.clearTimeout(pressed?.turning)
      pressed?.listening.abort()
      flight.current?.stop()
      setHeld(null)
      setGhost(null)
      setOpened(null)
      setNotice("")
    }
    return clear
  }, [])

  const calendar: Calendar = {
    date,
    today,
    text,
    eventsOn: (day) => byDay.get(day) ?? [],
    held,
    airborne,
    saving,
    moves: Boolean(onEventMove),
    opens: Boolean(onEventClick),
    adds: Boolean(onAdd),
    hintId,
  }

  return (
    <CalendarContext.Provider value={calendar}>
      <section
        data-slot="event-calendar"
        aria-labelledby={titleId}
        className={cn(
          "@container relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
          className
        )}
        {...props}
      >
        <div
          ref={rootRef}
          onPointerDown={onPointerDown}
          onClick={onClick}
          onKeyDown={onKeyDown}
          onKeyUp={(event) => {
            // Firefox presses a button as Space comes up, whatever became of it going down.
            const { event: id } = (event.target as HTMLElement).dataset
            if (event.key === " " && id !== undefined && onEventMove) event.preventDefault()
          }}
          onBlur={(event) => {
            const left = event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)
            if (left && holding.current?.by === "keys") putBack()
          }}
          onContextMenu={(event) => {
            if (press.current?.lifted) event.preventDefault()
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-3">
            <h2
              id={titleId}
              aria-live="polite"
              suppressHydrationWarning
              className="me-auto text-base font-semibold tracking-tight @2xl:text-lg"
            >
              {view === "month" || first.slice(0, 7) === last.slice(0, 7)
                ? text.month(date)
                : text.months(first, last)}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-turn={-1}
                aria-label={`Previous ${view}`}
                onClick={() => turn(-1)}
                className={control}
              >
                <Icon name="back" className="rtl:-scale-x-100" />
              </button>
              <button
                type="button"
                onClick={() => goTo(givenToday ?? wallAt(Date.now(), timeZone).day)}
                className={cn(control, "px-3")}
              >
                Today
              </button>
              <button
                type="button"
                data-turn={1}
                aria-label={`Next ${view}`}
                onClick={() => turn(1)}
                className={control}
              >
                <Icon name="on" className="rtl:-scale-x-100" />
              </button>
            </div>
            <div className="flex items-center gap-2 @max-2xl:w-full">
              <SegmentedControl
                aria-label="View"
                size="sm"
                value={view}
                onValueChange={(value) => changeView(value === "week" ? "week" : "month")}
                options={[
                  { value: "month", label: "Month" },
                  { value: "week", label: "Week" },
                ]}
                className="@max-2xl:flex-1 @max-2xl:[&>button]:flex-1 @max-2xl:[&>button]:justify-center"
              />
              {onAdd ? (
                <button
                  type="button"
                  aria-label={`Add on ${text.date(date)}`}
                  suppressHydrationWarning
                  onClick={() => onAdd(date)}
                  className={cn(control, "px-3 @2xl:hidden")}
                >
                  <Icon name="plus" className="-ms-0.5 size-3.5" />
                  Add
                </button>
              ) : null}
            </div>
          </div>

          {view === "month" ? (
            <>
              <Month days={days} page={page} way={way} titleId={titleId} opened={opened?.day} />
              <div data-list="" className="min-h-40 border-t p-2 @2xl:hidden">
                <h3 suppressHydrationWarning className="px-2 pt-1.5 pb-1 text-sm font-medium">
                  {text.date(date)}
                </h3>
                <DayList day={date} />
              </div>
            </>
          ) : (
            <Week days={days} page={page} way={way} now={now} titleId={titleId} />
          )}

          <AnimatedPopover
            label={opened ? text.date(opened.day) : ""}
            anchor={opened?.anchor}
            onOpenChange={(open) => {
              if (!open) setOpened(null)
            }}
            // It keeps to itself what is done in it, and the calendar handles that as well.
            onPointerDown={onPointerDown}
            onClick={onClick}
            onKeyDown={onKeyDown}
            // Out of sight while an event is dragged from it, but there, as the touch began in it.
            className={cn("p-2", held && "invisible")}
          >
            <h3 className="px-2 pt-1.5 pb-1 text-sm font-medium">
              {opened ? text.date(opened.day) : null}
            </h3>
            {opened ? <DayList day={opened.day} /> : null}
          </AnimatedPopover>

          {ghost && airborne ? (
            <Airborne
              item={airborne}
              shape={ghost.shape}
              lifted={held !== null}
              boxRef={ghostRef}
            />
          ) : null}

          <AnimatePresence>
            {notice ? (
              <motion.div
                key="notice"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={
                  reduce ? { duration: 0.15, y: INSTANT } : { duration: 0.3, ease: EASE }
                }
                className="absolute inset-x-3 bottom-3 z-40 mx-auto flex w-fit items-center gap-2 rounded-xl border bg-popover py-2 ps-4 pe-2 text-sm text-popover-foreground shadow-lg"
              >
                <p className="text-pretty">{notice}</p>
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => setNotice("")}
                  className={quietButton}
                >
                  <Icon name="close" className="size-3.5" />
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <p id={hintId} hidden>
            Press Space to move it.
          </p>
          <p aria-live="assertive" aria-atomic="true" className="sr-only">
            <span key={said.turn}>{said.text}</span>
          </p>
        </div>
      </section>
    </CalendarContext.Provider>
  )
}
