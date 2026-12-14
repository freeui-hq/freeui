"use client"

import * as React from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"

import { cn } from "@/lib/utils"
import { Reveal, RevealGroup } from "@/registry/freeui/ui/reveal"

export type StoreLink = {
  /** Small first line, such as "Download for iOS". */
  label: string
  /** Larger second line, usually the store's name. */
  sublabel?: string
  href: string
  platform: "ios" | "android"
}

export interface AppShowcaseProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Pill above the title, a link when href is set. null hides it. */
  badge?: { label: string; href?: string } | null
  title?: string
  description?: string
  /** Download buttons. Defaults to iOS and Android. */
  stores?: StoreLink[]
  /** Your store rating out of 5, such as 4.8 from 2,000 reviews. Only a real one; null, the default, hides it. */
  rating?: { value: string; label: string } | null
  /** A soft light of the primary colour behind the phones. Off unless this hero is the page's one decoration. */
  glow?: boolean
}

const STORES: StoreLink[] = [
  { label: "Download for iOS", sublabel: "App Store", href: "#", platform: "ios" },
  { label: "Download for Android", sublabel: "Google Play", href: "#", platform: "android" },
]

const EASE = [0.22, 1, 0.36, 1] as const

type Side = "left" | "center" | "right"

// The side phones sit behind the centre one, pushed out by --spread, dropped by --drop and fanned.
const PLACE: Record<Side, string> = {
  left: "-translate-x-(--spread) translate-y-(--drop) -rotate-6 scale-88",
  center: "z-10",
  right: "translate-x-(--spread) translate-y-(--drop) rotate-6 scale-88",
}

// Each phone rises into place, and the side ones fan out from behind the centre one. The static HTML
// shows this first frame before the reduced-motion preference is known, so reduced motion starts from
// it too and only skips the transition.
const FROM: Record<Side, { opacity: number; y: number; x: string; rotate: number }> = {
  left: { opacity: 0, y: 64, x: "30%", rotate: 6 },
  center: { opacity: 0, y: 64, x: "0%", rotate: 0 },
  right: { opacity: 0, y: 64, x: "-30%", rotate: -6 },
}
const SHOWN = { opacity: 1, y: 0, x: "0%", rotate: 0 }
const DELAY: Record<Side, number> = { left: 0.4, center: 0.25, right: 0.4 }

/** Most the phones lean toward a mouse, in degrees. */
const TILT = 6
const TILT_SPRING = { stiffness: 150, damping: 20, mass: 0.7 }

const clamp = (n: number) => Math.min(1, Math.max(-1, n))

/**
 * The first screen of a mobile app's site: what the app does, buttons to get it from the stores,
 * a rating, and three phones showing the app. The phones rise into place once and lean toward a
 * mouse; touch and reduced motion get still phones.
 */
export function AppShowcase({
  badge = { label: "New: home screen widgets for launch day", href: "#" },
  title = "Launch day in your pocket",
  description = "Kite puts the checklist, the timeline and every owner on your phone. Tick off tasks between meetings and get a nudge the moment something slips.",
  stores = STORES,
  rating = null,
  glow = false,
  className,
  onPointerMove,
  onPointerLeave,
  ...props
}: AppShowcaseProps) {
  const titleId = React.useId()
  const stage = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const tiltX = useSpring(0, TILT_SPRING)
  const tiltY = useSpring(0, TILT_SPRING)

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    onPointerMove?.(event)
    if (reduce || event.pointerType !== "mouse" || !stage.current) return
    // The phones turn to face the pointer, measured from their centre across the whole hero.
    const hero = event.currentTarget.getBoundingClientRect()
    const box = stage.current.getBoundingClientRect()
    tiltY.set(clamp((event.clientX - box.left - box.width / 2) / (hero.width / 2)) * TILT)
    tiltX.set(clamp((box.top + box.height / 2 - event.clientY) / (hero.height / 2)) * TILT * 0.6)
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLElement>) {
    onPointerLeave?.(event)
    tiltX.set(0)
    tiltY.set(0)
  }

  return (
    <section
      data-slot="app-showcase"
      aria-labelledby={titleId}
      className={cn(
        "relative isolate overflow-x-clip [--bezel:var(--foreground)] dark:[--bezel:oklch(from_var(--background)_calc(l*0.5)_c_h)]",
        className
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 pt-20 pb-20 sm:pt-24 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:gap-8 lg:py-24 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-10">
        <RevealGroup className="flex flex-col items-center text-center lg:items-start lg:text-left">
          {badge ? (
            <Reveal>
              <Badge {...badge} />
            </Reveal>
          ) : null}
          <Reveal className="mt-6 first:mt-0">
            <h1
              id={titleId}
              className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl xl:text-6xl"
            >
              {title}
            </h1>
          </Reveal>
          {description ? (
            <Reveal className="mt-5">
              <p className="text-muted-foreground max-w-xl text-lg text-pretty">{description}</p>
            </Reveal>
          ) : null}
          {stores.length ? (
            <Reveal className="mt-8">
              <div className="flex flex-wrap justify-center gap-3 whitespace-nowrap lg:justify-start">
                {stores.map((store) => (
                  <StoreButton key={`${store.platform}-${store.label}`} store={store} />
                ))}
              </div>
            </Reveal>
          ) : null}
          {rating ? (
            <Reveal className="mt-6">
              <Rating {...rating} />
            </Reveal>
          ) : null}
        </RevealGroup>

        <div
          ref={stage}
          role="img"
          aria-label="The Kite app on three phones: today's launch checklist with the owner of each task, the launch day timeline, and launch notifications on the lock screen."
          className="relative mx-auto grid w-full max-w-[40rem] place-items-center [--drop:1.5rem] [--phone:14.75rem] [--spread:3.75rem] perspective-distant sm:[--phone:16rem] sm:[--spread:10rem] md:[--spread:11.5rem] lg:[--phone:15rem] lg:[--spread:10rem] xl:[--phone:17rem] xl:[--spread:12.5rem]"
        >
          {glow ? (
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[130%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--primary)_22%,transparent),transparent)]"
            />
          ) : null}
          <motion.div
            aria-hidden
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.3 }}
            style={{ rotateX: tiltX, rotateY: tiltY }}
            className="grid place-items-center"
          >
            <Phone side="left" reduce={reduce}>
              <TimelineScreen />
            </Phone>
            <Phone side="right" reduce={reduce}>
              <LockScreen />
            </Phone>
            <Phone side="center" reduce={reduce}>
              <TodayScreen />
            </Phone>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Badge({ label, href }: { label: string; href?: string }) {
  const pill =
    "inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm text-muted-foreground shadow-xs backdrop-blur"
  const content = (
    <>
      <span aria-hidden className="bg-primary size-1.5 shrink-0 rounded-full" />
      {label}
    </>
  )
  if (!href) return <p className={pill}>{content}</p>
  return (
    <a
      href={href}
      className={cn(
        pill,
        "group hover:text-foreground focus-visible:ring-ring/50 transition-colors outline-none focus-visible:ring-[3px]"
      )}
    >
      {content}
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="size-3.5 transition-transform motion-safe:group-hover:translate-x-0.5"
      >
        <path d="M6 3.5 10.5 8 6 12.5" />
      </svg>
    </a>
  )
}

function StoreButton({ store }: { store: StoreLink }) {
  return (
    <a
      href={store.href}
      data-platform={store.platform}
      className="bg-foreground text-background hover:bg-foreground/85 focus-visible:ring-ring/50 dark:text-foreground dark:hover:bg-muted inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl pr-4 pl-3.5 text-left shadow-sm transition-[background-color,scale] outline-none focus-visible:ring-[3px] motion-safe:active:scale-[0.98] max-sm:flex-1 sm:gap-3 sm:pr-5 sm:pl-4 dark:bg-(--bezel) dark:inset-ring dark:inset-ring-white/15"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="size-6 shrink-0"
      >
        <rect x="5.5" y="2" width="13" height="20" rx="3.2" />
        {store.platform === "ios" ? (
          <path d="M10.6 4.9h2.8" />
        ) : (
          <circle cx="12" cy="4.9" r="0.7" fill="currentColor" stroke="none" />
        )}
        <path d="M12 9.5v6m-2.5-2.5 2.5 2.5 2.5-2.5" />
      </svg>
      <span className="flex flex-col">
        {store.sublabel ? (
          <span className="text-[0.6875rem] leading-tight opacity-80">{store.label}</span>
        ) : null}
        <span className="text-base leading-tight font-semibold">
          {store.sublabel ?? store.label}
        </span>
      </span>
    </a>
  )
}

const STAR = "M12 2.8l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L3 9.4l6.2-.9Z"

function Stars() {
  return (
    <>
      {[0, 1, 2, 3, 4].map((star) => (
        <svg key={star} viewBox="0 0 24 24" className="size-4 shrink-0 fill-current">
          <path d={STAR} />
        </svg>
      ))}
    </>
  )
}

function Rating({ value, label }: { value: string; label: string }) {
  const score = Number.parseFloat(value.replace(",", "."))
  return (
    <p className="text-muted-foreground flex items-center gap-2.5 text-sm">
      {Number.isFinite(score) ? (
        <span aria-hidden className="text-foreground/20 relative flex">
          <Stars />
          <span
            className="text-foreground absolute inset-y-0 left-0 flex overflow-hidden"
            style={{ width: `${(Math.min(Math.max(score, 0), 5) / 5) * 100}%` }}
          >
            <Stars />
          </span>
        </span>
      ) : null}
      <span>
        <span className="sr-only">Rated </span>
        <span className="text-foreground font-semibold">{value}</span>
        <span className="sr-only"> out of 5</span> {label}
      </span>
    </p>
  )
}

/* ─── Phones ──────────────────────────────────────────────────────────────── */

function Phone({
  side,
  reduce,
  children,
}: {
  side: Side
  reduce: boolean | null
  children: React.ReactNode
}) {
  return (
    <div className={cn("col-start-1 row-start-1", PLACE[side])}>
      <motion.div
        variants={{ hidden: FROM[side], shown: SHOWN }}
        transition={reduce ? { duration: 0 } : { duration: 0.8, delay: DELAY[side], ease: EASE }}
        className="relative aspect-[71/147] w-(--phone) rounded-[calc(var(--phone)*0.165)] bg-(--bezel) p-[calc(var(--phone)*0.032)] shadow-2xl inset-ring shadow-black/25 inset-ring-white/15"
      >
        <span className="absolute top-[20%] -left-0.5 h-[6%] w-1 rounded-l-sm bg-(--bezel)" />
        <span className="absolute top-[28%] -left-0.5 h-[6%] w-1 rounded-l-sm bg-(--bezel)" />
        <span className="absolute top-[24%] -right-0.5 h-[10%] w-1 rounded-r-sm bg-(--bezel)" />
        <div className="bg-background text-foreground relative flex size-full flex-col overflow-hidden rounded-[calc(var(--phone)*0.133)] text-left">
          <span className="absolute top-2 left-1/2 z-20 h-5 w-[28%] -translate-x-1/2 rounded-full bg-(--bezel)" />
          {children}
        </div>
      </motion.div>
    </div>
  )
}

function StatusBar({ time }: { time?: string }) {
  return (
    <div className="flex h-10 shrink-0 items-center justify-between px-5 pt-0.5 text-[0.8125rem] font-semibold tabular-nums">
      <span>{time}</span>
      <svg viewBox="0 0 64 12" className="h-2.5 w-auto fill-current">
        <rect x="0" y="8" width="3" height="4" rx="0.8" />
        <rect x="4.5" y="5.7" width="3" height="6.3" rx="0.8" />
        <rect x="9" y="3.3" width="3" height="8.7" rx="0.8" />
        <rect x="13.5" y="1" width="3" height="11" rx="0.8" />
        <path
          d="M22.6 5.1a9 9 0 0 1 12.8 0M25.2 7.7a5.4 5.4 0 0 1 7.6 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="29" cy="10.4" r="1.4" />
        <rect
          x="40.5"
          y="1.5"
          width="19"
          height="9"
          rx="2.6"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.4"
        />
        <rect x="42.2" y="3.2" width="13" height="5.6" rx="1.4" />
        <rect x="60.8" y="4.5" width="1.6" height="3" rx="0.8" fillOpacity="0.4" />
      </svg>
    </div>
  )
}

function Avatar({ name, photo, className }: { name: string; photo: string; className?: string }) {
  return (
    <span
      className={cn(
        "bg-muted text-muted-foreground relative grid shrink-0 place-items-center overflow-hidden rounded-full text-[0.5625rem] font-semibold",
        className
      )}
    >
      {name
        .split(" ")
        .map((part) => part[0])
        .join("")}
      {/* The photo sits above the initials, so a missing photo leaves the initials. */}
      <span
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${photo}")` }}
      />
    </span>
  )
}

const TABS = [
  {
    label: "Today",
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m8.6 12.2 2.3 2.3 4.5-4.7" />
      </>
    ),
  },
  { label: "Timeline", icon: <path d="M5 6.5h8M9 12h10M7 17.5h7" strokeWidth={2.4} /> },
  {
    label: "Inbox",
    icon: (
      <>
        <path d="M4 13.5 6.1 6.4A2 2 0 0 1 8 5h8a2 2 0 0 1 1.9 1.4L20 13.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18Z" />
        <path d="M4 13.5h4.5l1.2 2h4.6l1.2-2H20" />
      </>
    ),
  },
  {
    label: "Team",
    icon: (
      <>
        <circle cx="9" cy="8.5" r="3" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
        <circle cx="16.5" cy="9.5" r="2.4" />
        <path d="M16 14a4.6 4.6 0 0 1 5 4.6" />
      </>
    ),
  },
]

function TabBar({ active }: { active: string }) {
  return (
    <div className="bg-background/85 absolute inset-x-0 bottom-0 border-t px-2 pt-1.5 pb-5 backdrop-blur-md">
      <div className="grid grid-cols-4">
        {TABS.map((tab) => (
          <span
            key={tab.label}
            className={cn(
              "flex flex-col items-center gap-0.5 text-[0.625rem] font-medium",
              tab.label === active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              {tab.icon}
            </svg>
            {tab.label}
          </span>
        ))}
      </div>
      <span className="bg-foreground absolute bottom-1.5 left-1/2 h-1 w-1/3 -translate-x-1/2 rounded-full" />
    </div>
  )
}

function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path
        d="m4 8.5 2.5 2.5L12 5.5"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ─── Screen 1: today's checklist ─────────────────────────────────────────── */

const CHECKLIST = [
  { task: "QA sign-off", owner: "Kofi Larbi", photo: "/images/people/kofi-larbi.webp", done: true },
  {
    task: "Press briefing",
    owner: "Nina Petrova",
    photo: "/images/people/nina-petrova.webp",
    done: true,
  },
  {
    task: "Pricing page",
    owner: "Mateo Ruiz",
    photo: "/images/people/mateo-ruiz.webp",
    done: true,
  },
  { task: "Store listings", owner: "Hana Kim", photo: "/images/people/hana-kim.webp", done: true },
  {
    task: "Release notes",
    owner: "Jonas Tamm",
    photo: "/images/people/jonas-tamm.webp",
    done: true,
  },
  {
    task: "Support replies",
    owner: "Yusuf Demir",
    photo: "/images/people/yusuf-demir.webp",
    due: "11:00",
  },
  {
    task: "Launch review",
    owner: "Freya Holm",
    photo: "/images/people/freya-holm.webp",
    due: "17:00",
  },
]

function TodayScreen() {
  const done = CHECKLIST.filter((item) => item.done).length
  return (
    <>
      <StatusBar time="10:02" />
      <div className="px-4 pt-2">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-muted-foreground text-[0.6875rem] font-medium">Thursday, May 14</p>
            <p className="mt-0.5 text-[1.375rem] leading-tight font-semibold tracking-tight">
              Launch day
            </p>
          </div>
          <Avatar name="Amara Mensah" photo="/images/people/amara-mensah.webp" className="size-8" />
        </div>
        <div className="bg-primary text-primary-foreground mt-3 rounded-2xl p-3 shadow-sm">
          <div className="flex items-center justify-between text-[0.6875rem] font-medium opacity-85">
            <span>Spring release</span>
            <span className="flex items-center gap-1">
              <span className="bg-primary-foreground size-1.5 rounded-full" />
              Live
            </span>
          </div>
          <p className="mt-1 text-[0.9375rem] font-semibold">Out in both stores</p>
          <div className="bg-primary-foreground/25 mt-2.5 h-1.5 rounded-full">
            <div
              className="bg-primary-foreground h-full rounded-full"
              style={{ width: `${(done / CHECKLIST.length) * 100}%` }}
            />
          </div>
          <p className="mt-1.5 text-[0.6875rem] opacity-85">
            {done} of {CHECKLIST.length} tasks done
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between text-[0.6875rem]">
          <span className="text-muted-foreground font-semibold tracking-wide uppercase">
            Checklist
          </span>
          <span className="text-primary font-medium">See all</span>
        </div>
        <ul className="mt-1">
          {CHECKLIST.map((item) => (
            <li key={item.task} className="flex h-10 items-center gap-2.5 border-b last:border-b-0">
              {item.done ? (
                <span className="bg-primary text-primary-foreground grid size-[1.125rem] shrink-0 place-items-center rounded-full">
                  <Check className="size-2.5" />
                </span>
              ) : (
                <span className="border-muted-foreground/50 size-[1.125rem] shrink-0 rounded-full border-[1.5px]" />
              )}
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-[0.8125rem]",
                  item.done && "text-muted-foreground"
                )}
              >
                {item.task}
              </span>
              {item.due ? (
                <span className="text-muted-foreground text-[0.6875rem] tabular-nums">
                  {item.due}
                </span>
              ) : null}
              <Avatar name={item.owner} photo={item.photo} className="size-6" />
            </li>
          ))}
        </ul>
      </div>
      <TabBar active="Today" />
    </>
  )
}

/* ─── Screen 2: the launch day timeline ───────────────────────────────────── */

const WEEK = [
  { day: "Mon", date: "11" },
  { day: "Tue", date: "12" },
  { day: "Wed", date: "13" },
  { day: "Thu", date: "14" },
  { day: "Fri", date: "15" },
]

const AGENDA = [
  { time: "08:30", title: "QA sign-off", owner: "Kofi", state: "done" },
  { time: "09:00", title: "Embargo lifts", owner: "Nina", state: "done" },
  { time: "10:00", title: "Live in both stores", owner: "Amara", state: "now" },
  { time: "11:00", title: "Blog post and email", owner: "Jonas", state: "next" },
  { time: "13:00", title: "Support office hours", owner: "Yusuf", state: "next" },
  { time: "17:00", title: "Launch review", owner: "Freya", state: "next" },
] as const

function TimelineScreen() {
  return (
    <>
      <StatusBar time="10:02" />
      <div className="px-4 pt-1">
        <span className="text-primary flex items-center gap-0.5 text-xs font-medium">
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
            <path
              d="M10 3.5 5.5 8l4.5 4.5"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Launches
        </span>
        <p className="mt-1.5 text-xl leading-tight font-semibold tracking-tight">Spring release</p>
        <p className="text-muted-foreground mt-0.5 text-[0.6875rem]">Launch week, day 4 of 5</p>
        <div className="mt-3 grid grid-cols-5 gap-1">
          {WEEK.map(({ day, date }) => (
            <span
              key={date}
              className={cn(
                "flex flex-col items-center rounded-xl py-1.5",
                date === "14" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              )}
            >
              <span className="text-[0.625rem] font-medium">{day}</span>
              <span className="text-[0.8125rem] font-semibold tabular-nums">{date}</span>
            </span>
          ))}
        </div>
        <ol className="relative mt-4 flex flex-col gap-3">
          {/* Through the dots: past the 2.25rem times, the 0.75rem gap and half the 0.625rem dot. */}
          <span className="bg-border absolute top-1.5 bottom-1.5 left-[calc(3.3125rem-0.5px)] w-px" />
          {AGENDA.map((item) => (
            <li key={item.time} className="relative flex items-start gap-3">
              <span className="text-muted-foreground w-9 shrink-0 pt-px text-right text-[0.6875rem] tabular-nums">
                {item.time}
              </span>
              <span className="grid h-4 w-2.5 shrink-0 place-items-center">
                <span
                  className={cn(
                    "rounded-full",
                    item.state === "done" && "bg-primary size-2",
                    item.state === "now" && "bg-primary ring-accent size-2.5 ring-4",
                    item.state === "next" &&
                      "border-muted-foreground/50 bg-background size-2 border-[1.5px]"
                  )}
                />
              </span>
              <span
                className={cn(
                  "min-w-0 flex-1",
                  item.state === "now" &&
                    "bg-accent text-accent-foreground -my-1.5 rounded-xl px-2.5 py-1.5"
                )}
              >
                <span
                  className={cn(
                    "block truncate text-[0.8125rem] font-medium",
                    item.state === "done" && "text-muted-foreground"
                  )}
                >
                  {item.title}
                </span>
                <span
                  className={cn(
                    "block text-[0.6875rem]",
                    item.state === "now" ? "opacity-80" : "text-muted-foreground"
                  )}
                >
                  {item.state === "now" ? `Now, ${item.owner}` : item.owner}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <TabBar active="Timeline" />
    </>
  )
}

/* ─── Screen 3: notifications on the lock screen ──────────────────────────── */

const NOTIFICATIONS = [
  {
    title: "Spring release is live",
    when: "now",
    body: "It is out in both stores. 312 sign-ups so far.",
  },
  {
    title: "Mateo finished the pricing page",
    when: "9m ago",
    body: "5 of 7 launch tasks are done.",
  },
  { title: "The embargo has lifted", when: "1h ago", body: "Nina sent the press list." },
]

const WALLPAPER = [
  "radial-gradient(90% 55% at 10% 5%, oklch(from var(--primary) calc(l + 0.2) c calc(h + 45)), transparent 70%)",
  "radial-gradient(80% 60% at 100% 100%, oklch(from var(--primary) calc(l - 0.12) c calc(h - 25)), transparent 75%)",
].join(", ")

function LockScreen() {
  return (
    <div
      className="bg-primary text-primary-foreground flex size-full flex-col"
      style={{ backgroundImage: WALLPAPER }}
    >
      <StatusBar />
      <div className="mt-5 flex flex-col items-center">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className="size-3.5 opacity-85"
        >
          <rect x="3.5" y="7" width="9" height="7" rx="1.8" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
        </svg>
        <p className="mt-2 text-[0.8125rem] font-medium opacity-85">Thursday, May 14</p>
        <p className="text-[2.75rem] leading-tight font-semibold tracking-tight tabular-nums">
          10:02
        </p>
      </div>
      <div className="mt-auto flex flex-col gap-1.5 px-2 pb-9">
        {NOTIFICATIONS.map((note) => (
          <div
            key={note.title}
            className="bg-background/80 text-foreground flex gap-2.5 rounded-2xl p-2.5 shadow-sm backdrop-blur-md"
          >
            <span className="bg-primary grid size-7 shrink-0 place-items-center rounded-lg">
              <svg viewBox="0 0 24 24" className="fill-primary-foreground size-4">
                <path d="M12 2 21 11 12 22 3 11 12 2Z" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-semibold">{note.title}</span>
                <span className="text-muted-foreground shrink-0 text-[0.625rem]">{note.when}</span>
              </span>
              <span className="text-muted-foreground block text-[0.6875rem] leading-snug">
                {note.body}
              </span>
            </span>
          </div>
        ))}
      </div>
      <span className="bg-primary-foreground absolute bottom-2 left-1/2 h-1 w-1/3 -translate-x-1/2 rounded-full" />
    </div>
  )
}
