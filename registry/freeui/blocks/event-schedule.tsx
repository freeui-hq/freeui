"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import {
  AnimatedTabs,
  AnimatedTabsContent,
  AnimatedTabsList,
  AnimatedTabsTrigger,
} from "@/registry/freeui/ui/animated-tabs"

export type ScheduleSpeaker = {
  name: string
  role?: string
  /** Photo URL. Without one, or while it loads, the initials are shown. */
  image?: string
}

export type ScheduleSession = {
  id: string
  /** Shown as written. "09:30" and "9:30 AM" also give the time element its datetime. */
  time: string
  /** Written like time. */
  endTime?: string
  title: string
  /** Shown when the session is opened. */
  description?: string
  /** Sessions without a track, such as keynotes and breaks, are for everyone and stay in every track view. */
  track?: string
  room?: string
  speakers?: ScheduleSpeaker[]
  /** A talk unless set. Breaks are quiet rows left out of the count, and keynotes are tinted. */
  kind?: "talk" | "workshop" | "break" | "keynote"
}

export type ScheduleDay = {
  id: string
  /** Short name on the tab, such as "Day 1". */
  label: string
  /** As people read it, such as "Thursday, May 13". */
  date: string
  /** Machine-readable, such as "2027-05-13". */
  dateTime: string
  sessions: ScheduleSession[]
}

export interface EventScheduleProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  days?: ScheduleDay[]
}

const person = (name: string, role: string, photo: string): ScheduleSpeaker => ({
  name,
  role,
  image: `/images/people/${photo}.webp`,
})

const DAYS: ScheduleDay[] = [
  {
    id: "day-1",
    label: "Day 1",
    date: "Thursday, May 13",
    dateTime: "2027-05-13",
    sessions: [
      {
        id: "registration",
        time: "08:30",
        endTime: "09:30",
        title: "Registration and coffee",
        room: "Foyer",
        kind: "break",
      },
      {
        id: "opening-keynote",
        time: "09:30",
        endTime: "10:15",
        title: "Calm launches, on purpose",
        description:
          "Why most launches end in a late-night scramble, and what two years of watching teams plan in Kite taught us about the calm ones.",
        room: "Main hall",
        speakers: [person("Lena Okafor", "Co-founder and CEO, Kite", "lena-okafor")],
        kind: "keynote",
      },
      {
        id: "launch-brief",
        time: "10:30",
        endTime: "11:15",
        title: "The launch brief people actually read",
        description:
          "One page that answers the questions sales, support and marketing will ask anyway. Amara walks through the brief Fernhill has used for its last twelve launches.",
        track: "Product",
        room: "Main hall",
        speakers: [person("Amara Mensah", "Head of Product, Fernhill", "amara-mensah")],
      },
      {
        id: "feature-flags",
        time: "10:30",
        endTime: "11:15",
        title: "Feature flags are the launch plan",
        description:
          "Ship the code weeks early, then launch with a switch. How Kestrel rolls out by customer group and keeps a way back at every step.",
        track: "Engineering",
        room: "Loft",
        speakers: [person("Kofi Larbi", "Engineering Manager, Kestrel", "kofi-larbi")],
      },
      {
        id: "announcement-email",
        time: "11:30",
        endTime: "12:15",
        title: "The announcement email nobody unsubscribes from",
        description:
          "Subject lines, send times and the one paragraph that matters, from fifty launch emails and what their readers did next.",
        track: "Marketing",
        room: "Main hall",
        speakers: [person("Nina Petrova", "Marketing, Kite", "nina-petrova")],
      },
      {
        id: "lunch-1",
        time: "12:15",
        endTime: "13:30",
        title: "Lunch",
        room: "Courtyard",
        kind: "break",
      },
      {
        id: "release-pipeline",
        time: "13:30",
        endTime: "15:00",
        title: "Connect your release pipeline to Kite",
        description:
          "Bring a laptop and a repository. By the end, merged pull requests tick off launch tasks and a failed deploy marks the launch at risk. Twenty seats.",
        track: "Engineering",
        room: "Workshop room",
        speakers: [
          person("Tomás Silva", "Engineer, Kite", "tomas-silva"),
          person("Yusuf Demir", "Engineer, Kite", "yusuf-demir"),
        ],
        kind: "workshop",
      },
      {
        id: "pricing",
        time: "13:30",
        endTime: "14:15",
        title: "Changing prices without the panic",
        description:
          "Lumio raised prices for every customer in one week and kept them. Rhea on the order of emails, calls and pages that made it work.",
        track: "Product",
        room: "Main hall",
        speakers: [person("Rhea Sato", "COO, Lumio", "rhea-sato")],
      },
      {
        id: "support-panel",
        time: "14:30",
        endTime: "15:15",
        title: "What customers hear on launch day",
        description:
          "A panel with the people who answer the tickets. What to tell support before the announcement goes out, and which promises to leave out of it.",
        track: "Marketing",
        room: "Main hall",
        speakers: [
          person("Daniel Okafor", "Head of Support, Tidewater", "daniel-okafor"),
          person("Freya Holm", "Customer success, Kite", "freya-holm"),
          person("Sara Lindqvist", "Operations, Parallax", "sara-lindqvist"),
        ],
      },
    ],
  },
  {
    id: "day-2",
    label: "Day 2",
    date: "Friday, May 14",
    dateTime: "2027-05-14",
    sessions: [
      {
        id: "coffee",
        time: "09:00",
        endTime: "09:30",
        title: "Coffee and pastries",
        room: "Foyer",
        kind: "break",
      },
      {
        id: "launch-dashboard",
        time: "09:30",
        endTime: "10:15",
        title: "The launch-day dashboard we actually watch",
        description:
          "Five numbers on one screen, and the alerts that wake someone up. Priya shows the dashboard Fernhill keeps open from launch morning until the Monday after.",
        track: "Engineering",
        room: "Main hall",
        speakers: [person("Priya Raman", "CTO, Fernhill", "priya-raman")],
      },
      {
        id: "launch-page",
        time: "09:30",
        endTime: "10:15",
        title: "A launch page that answers the first ten questions",
        description:
          "Brightline cut launch-week support email by a third by answering questions on the page itself. Ines shares the ten questions and where each answer goes.",
        track: "Marketing",
        room: "Loft",
        speakers: [person("Ines Duarte", "Founder, Brightline", "ines-duarte")],
      },
      {
        id: "plan-workshop",
        time: "10:30",
        endTime: "12:00",
        title: "Plan a launch in ninety minutes",
        description:
          "Bring a real launch. Hana and Jonas take you from a blank timeline to owners, dates and a brief your team can review on Monday. Twenty seats.",
        track: "Product",
        room: "Workshop room",
        speakers: [
          person("Hana Kim", "Designer, Kite", "hana-kim"),
          person("Jonas Tamm", "Product Manager, Northpeak", "jonas-tamm"),
        ],
        kind: "workshop",
      },
      {
        id: "measuring",
        time: "10:30",
        endTime: "11:15",
        title: "Measuring a launch after the first week",
        description:
          "Launch-day traffic is easy to count. Lena on the numbers that tell you a month later whether the launch worked, and how to collect them before you need them.",
        track: "Marketing",
        room: "Main hall",
        speakers: [person("Lena Brandt", "Growth Lead, Tidewater", "lena-brandt")],
      },
      {
        id: "lunch-2",
        time: "12:00",
        endTime: "13:00",
        title: "Lunch",
        room: "Courtyard",
        kind: "break",
      },
      {
        id: "cutting-scope",
        time: "13:00",
        endTime: "13:45",
        title: "Cutting scope in launch week",
        description:
          "Something always slips. Wen on deciding what to cut, who decides, and how to tell everyone without moving the date.",
        track: "Product",
        room: "Main hall",
        speakers: [person("Wen Hao", "Product Lead, Monolith", "wen-hao")],
      },
      {
        id: "closing-keynote",
        time: "14:00",
        endTime: "14:45",
        title: "What ships next in Kite",
        description:
          "A first look at what the team is building this year, with time for your questions. Drinks on the terrace afterwards.",
        room: "Main hall",
        speakers: [person("Mateo Ruiz", "Co-founder, Kite", "mateo-ruiz")],
        kind: "keynote",
      },
    ],
  },
]

const EASE = [0.22, 1, 0.36, 1] as const
const INSTANT = { duration: 0 }
const ROW_IN = {
  height: { duration: 0.45, ease: EASE },
  opacity: { duration: 0.35, ease: EASE, delay: 0.08 },
}
const ROW_OUT = { height: { duration: 0.35, ease: EASE }, opacity: { duration: 0.2, ease: EASE } }

// Phones scroll the tabs and the track filter sideways, edge to edge, fading out at the edges.
const SCROLLER =
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-sm:[mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]"

type SessionKind = NonNullable<ScheduleSession["kind"]>

const BADGES: Partial<Record<SessionKind, { label: string; className: string }>> = {
  keynote: { label: "Keynote", className: "bg-primary text-primary-foreground" },
  workshop: { label: "Workshop", className: "border border-border bg-background text-foreground" },
}

// Each track takes the theme's primary hue turned by the golden angle, so any number of tracks
// stay apart, and a track keeps its colour on every day and when more tracks are added.
const trackColor = (index: number) =>
  `oklch(from var(--primary) 0.62 0.13 calc(h + ${(index * 137.5) % 360}))`

const pillStyle = (index: number): React.CSSProperties => ({
  background: `color-mix(in oklab, ${trackColor(index)} 14%, var(--card))`,
  color: `color-mix(in oklab, ${trackColor(index)} 62%, var(--foreground))`,
})

/** The datetime for a time such as "09:30", "9:30 AM" or "1:30 p.m." on a day such as "2027-05-13". */
function stamp(date: string, time: string) {
  const match = /^(\d{1,2}):(\d{2})\s*(?:([ap])\.?m\.?)?$/i.exec(time.trim())
  if (!match) return undefined
  const [, hour, minute, half] = match
  const hours = half ? (Number(hour) % 12) + (half.toLowerCase() === "p" ? 12 : 0) : Number(hour)
  return hours < 24 ? `${date}T${String(hours).padStart(2, "0")}:${minute}` : undefined
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

function names(speakers: ScheduleSpeaker[]) {
  const all = speakers.map((speaker) => speaker.name)
  return all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0]
}

/** The tracks with sessions on this day, in the order of the whole schedule. */
const tracksOn = (day: ScheduleDay, tracks: string[]) =>
  tracks.filter((track) => day.sessions.some((session) => session.track === track))

/** The chosen track, or null for the whole day when the day has no sessions in it. */
const trackOn = (day: ScheduleDay, track: string | null) =>
  track && day.sessions.some((session) => session.track === track) ? track : null

function sessionsShown(day: ScheduleDay, track: string | null) {
  const shown = trackOn(day, track)
  return shown
    ? day.sessions.filter((session) => !session.track || session.track === shown)
    : day.sessions
}

function Avatar({ speaker, className }: { speaker: ScheduleSpeaker; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-muted text-muted-foreground relative grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold",
        className
      )}
    >
      {initials(speaker.name)}
      {speaker.image ? (
        <span
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${speaker.image}")` }}
        />
      ) : null}
    </span>
  )
}

function Room({ room }: { room: string }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-1.5">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0 self-center">
        <path
          d="M8 14.5s4.5-4.1 4.5-7.75a4.5 4.5 0 0 0-9 0C3.5 10.4 8 14.5 8 14.5Z"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
        <circle cx="8" cy="6.75" r="1.6" stroke="currentColor" strokeWidth={1.4} />
      </svg>
      <span className="sr-only">Room: </span>
      {room}
    </span>
  )
}

function Times({ day, session }: { day: ScheduleDay; session: ScheduleSession }) {
  return (
    <p className="flex items-center gap-2 text-sm tabular-nums md:flex-col md:items-start md:gap-0.5">
      <time dateTime={stamp(day.dateTime, session.time)} className="font-medium">
        {session.time}
      </time>
      {session.endTime ? (
        <>
          <span aria-hidden className="bg-muted-foreground/60 h-px w-2.5 md:hidden" />
          <span className="sr-only">to</span>
          <time dateTime={stamp(day.dateTime, session.endTime)} className="text-muted-foreground">
            {session.endTime}
          </time>
        </>
      ) : null}
    </p>
  )
}

function Session({
  session,
  trackIndex,
  reduce,
}: {
  session: ScheduleSession
  trackIndex: number
  reduce: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const panelId = React.useId()
  const speakers = session.speakers ?? []
  const keynote = session.kind === "keynote"
  const badge = session.kind ? BADGES[session.kind] : undefined
  const roles = speakers.some((speaker) => speaker.role)
  const expandable = Boolean(session.description) || roles

  return (
    <div
      className={cn(
        "relative min-w-0 rounded-2xl border p-4 transition-colors sm:p-5",
        keynote ? "bg-accent" : "bg-card text-card-foreground",
        expandable && "hover:border-foreground/20"
      )}
    >
      <h4
        className={cn("font-semibold tracking-tight text-pretty", keynote ? "text-xl" : "text-lg")}
      >
        {expandable ? (
          // The button stretches over the card, so a tap anywhere on it opens the session.
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
            className="group/toggle focus-visible:after:ring-ring/50 flex w-full items-start justify-between gap-4 text-start outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-inset"
          >
            <span className="min-w-0">{session.title}</span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden
              className={cn(
                "text-muted-foreground group-hover/toggle:text-foreground mt-1.5 size-4 shrink-0 transition-[rotate,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                open && "rotate-180"
              )}
            >
              <path
                d="m4 6 4 4 4-4"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          session.title
        )}
      </h4>

      <div className="mt-3 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          {badge ? (
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", badge.className)}>
              {badge.label}
            </span>
          ) : null}
          {session.track ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={pillStyle(trackIndex)}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              <span className="sr-only">Track: </span>
              {session.track}
            </span>
          ) : null}
          {session.room ? <Room room={session.room} /> : null}
        </div>

        {speakers.length ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex -space-x-2">
              {speakers.map((speaker) => (
                <Avatar
                  key={speaker.name}
                  speaker={speaker}
                  className={cn(
                    "size-7 text-[0.625rem] ring-2",
                    keynote ? "ring-accent" : "ring-card"
                  )}
                />
              ))}
            </span>
            <span className="text-sm text-pretty">{names(speakers)}</span>
          </div>
        ) : null}
      </div>

      {expandable ? (
        <motion.div
          id={panelId}
          inert={!open}
          initial={false}
          animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
          transition={
            reduce
              ? INSTANT
              : {
                  height: { duration: 0.4, ease: EASE },
                  opacity: { duration: 0.25, ease: EASE, delay: open ? 0.05 : 0 },
                }
          }
          className="relative overflow-hidden"
        >
          <div className="flex flex-col gap-4 pt-4">
            {session.description ? (
              <p className="text-muted-foreground max-w-2xl leading-relaxed text-pretty">
                {session.description}
              </p>
            ) : null}
            {roles ? (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {speakers.map((speaker) => (
                  <li key={speaker.name} className="flex items-center gap-3">
                    <Avatar speaker={speaker} className="size-10 text-xs" />
                    <span className="flex min-w-0 flex-col text-sm">
                      <span className="font-medium">{speaker.name}</span>
                      {speaker.role ? (
                        <span className="text-muted-foreground">{speaker.role}</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </div>
  )
}

function Break({ session }: { session: ScheduleSession }) {
  return (
    <div className="bg-muted/60 text-muted-foreground flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl px-4 py-3 text-sm sm:px-5">
      <span className="text-foreground/80 font-medium">{session.title}</span>
      {session.room ? <Room room={session.room} /> : null}
      {session.description ? <span className="text-pretty">{session.description}</span> : null}
    </div>
  )
}

function DaySessions({
  day,
  sessions,
  tracks,
  reduce,
}: {
  day: ScheduleDay
  sessions: ScheduleSession[]
  tracks: string[]
  reduce: boolean
}) {
  return (
    <ol>
      <AnimatePresence initial={false}>
        {sessions.map((session) => (
          // Rows grow and shrink as they come and go, so the rows around them glide into place.
          <motion.li
            key={session.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: reduce ? INSTANT : ROW_IN }}
            exit={{ height: 0, opacity: 0, transition: reduce ? INSTANT : ROW_OUT }}
            className="overflow-hidden"
          >
            <div className="grid items-baseline gap-2 pb-3 md:grid-cols-[5rem_minmax(0,1fr)] md:gap-6">
              <Times day={day} session={session} />
              {session.kind === "break" ? (
                <Break session={session} />
              ) : (
                <Session
                  session={session}
                  trackIndex={tracks.indexOf(session.track ?? "")}
                  reduce={reduce}
                />
              )}
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  )
}

/**
 * The agenda of a conference or launch event: a tab for each day, a filter by track, and the
 * sessions in time order with their room, track and speakers. A session opens to show its
 * description and who is speaking. Breaks sit between them as quiet rows.
 */
export function EventSchedule({
  title = "Schedule",
  description = "Kite Launch Summit runs May 13 and 14 at the Ropeworks in Wrenhaven. All times are local.",
  days = DAYS,
  className,
  ...props
}: EventScheduleProps) {
  const headingId = React.useId()
  const filterName = React.useId()
  const reduce = useReducedMotion() ?? false
  const [dayId, setDayId] = React.useState(days[0]?.id)
  const [track, setTrack] = React.useState<string | null>(null)
  const day = days.find((entry) => entry.id === dayId) ?? days[0]
  const tracks = [
    ...new Set(days.flatMap((entry) => entry.sessions.flatMap((session) => session.track || []))),
  ]

  const dayTracks = day ? tracksOn(day, tracks) : []
  const shownTrack = day ? trackOn(day, track) : null
  const count = day
    ? sessionsShown(day, track).filter((session) => session.kind !== "break").length
    : 0

  return (
    <section
      data-slot="event-schedule"
      aria-labelledby={headingId}
      className={cn("py-24", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2
            id={headingId}
            className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl"
          >
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground mt-4 text-lg text-pretty">{description}</p>
          ) : null}
        </div>

        {day ? (
          <AnimatedTabs
            value={day.id}
            onValueChange={setDayId}
            variant="underline"
            className="mt-12"
          >
            {/* The padding leaves room for the focus ring inside the scrolling area. */}
            <div className={cn("-mx-6 -my-1 overflow-x-auto px-6 py-1 sm:-mx-1 sm:px-1", SCROLLER)}>
              <AnimatedTabsList aria-label="Days" className="w-max min-w-full gap-8">
                {days.map((entry) => (
                  <AnimatedTabsTrigger
                    key={entry.id}
                    value={entry.id}
                    className="pb-3.5 text-start"
                  >
                    <span className="flex flex-col items-start gap-0.5">
                      <span className="text-base font-semibold">{entry.label}</span>
                      <time
                        dateTime={entry.dateTime}
                        className="text-muted-foreground text-sm font-normal"
                      >
                        {entry.date}
                      </time>
                    </span>
                  </AnimatedTabsTrigger>
                ))}
              </AnimatedTabsList>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              {dayTracks.length > 1 ? (
                <fieldset className="-mx-6 min-w-0 sm:-mx-1">
                  <legend className="sr-only">Filter by track</legend>
                  <div
                    className={cn(
                      "flex gap-2 overflow-x-auto px-6 py-1 sm:flex-wrap sm:px-1",
                      SCROLLER
                    )}
                  >
                    {[null, ...dayTracks].map((option) => (
                      <label
                        key={option ?? "all"}
                        className="bg-background text-muted-foreground hover:bg-muted hover:text-foreground has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-ring/50 relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors has-focus-visible:ring-[3px] motion-reduce:transition-none"
                      >
                        <input
                          type="radio"
                          name={filterName}
                          value={option ?? ""}
                          checked={option === shownTrack}
                          onChange={() => setTrack(option)}
                          // The radio is a pixel inside its pill; the margin keeps the whole pill
                          // clear of a sticky header when focus scrolls to it.
                          className="sr-only scroll-my-4"
                        />
                        {option ? (
                          <span
                            aria-hidden
                            className="size-2 rounded-full"
                            style={{ background: trackColor(tracks.indexOf(option)) }}
                          />
                        ) : null}
                        {option ?? "All"}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              {/* A new node for every change, so the count is read even when it stays the same. */}
              <p role="status" className="text-muted-foreground shrink-0 text-sm tabular-nums">
                <span key={`${day.id}:${shownTrack}`}>
                  {count} {count === 1 ? "session" : "sessions"}
                </span>
              </p>
            </div>

            {days.map((entry) => (
              <AnimatedTabsContent key={entry.id} value={entry.id}>
                <h3 className="sr-only">
                  {entry.label}, <time dateTime={entry.dateTime}>{entry.date}</time>
                </h3>
                <DaySessions
                  day={entry}
                  sessions={sessionsShown(entry, track)}
                  tracks={tracks}
                  reduce={reduce}
                />
              </AnimatedTabsContent>
            ))}
          </AnimatedTabs>
        ) : null}
      </div>
    </section>
  )
}
