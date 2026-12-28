import type { ReactNode } from "react"
import { Figtree } from "next/font/google"

import { cn } from "@/lib/utils"
import { AppShowcase, type StoreLink } from "@/registry/freeui/blocks/app-showcase"
import { CtaAurora } from "@/registry/freeui/blocks/cta-aurora"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FeaturesTabs } from "@/registry/freeui/blocks/features-tabs"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { ScrollStory } from "@/registry/freeui/blocks/scroll-story"
import { TestimonialsWall } from "@/registry/freeui/blocks/testimonials-wall"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Figtree({ subsets: ["latin"], preload: false })

export const metadata = {
  title: "Kite for iOS and Android: launch day in your pocket",
  description:
    "The Kite app puts the checklist, the timeline and every owner on your phone. Tick off tasks between meetings, get a nudge when something slips, and keep working offline.",
}

// Your App Store and Google Play listings. The hero and the download section both link here.
const APP_STORE = "#"
const GOOGLE_PLAY = "#"

const STORES: StoreLink[] = [
  { label: "Download for iOS", sublabel: "App Store", href: APP_STORE, platform: "ios" },
  {
    label: "Download for Android",
    sublabel: "Google Play",
    href: GOOGLE_PLAY,
    platform: "android",
  },
]

/** The same phones as on the buttons at the top of the page. */
function StoreIcon({ platform }: Pick<StoreLink, "platform">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5.5" y="2" width="13" height="20" rx="3.2" />
      {platform === "ios" ? (
        <path d="M10.6 4.9h2.8" />
      ) : (
        <circle cx="12" cy="4.9" r="0.7" fill="currentColor" stroke="none" />
      )}
      <path d="M12 9.5v6m-2.5-2.5 2.5 2.5 2.5-2.5" />
    </svg>
  )
}

const NAVIGATION = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
]

function Avatar({ name, photo, className }: { name: string; photo: string; className?: string }) {
  return (
    <span
      className={cn(
        "bg-muted text-muted-foreground relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-full text-[0.5625rem] font-semibold",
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

/* ─── Features, one picture per step of the story ─────────────────────────── */

const card = "w-full max-w-sm rounded-2xl border bg-card p-4 text-sm text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"

// A phone wallpaper mixed from the theme colour, behind the notification and the widgets.
const WALLPAPER = [
  "radial-gradient(90% 60% at 0% 0%, oklch(from var(--primary) calc(l + 0.2) c calc(h + 45)), transparent 70%)",
  "radial-gradient(80% 60% at 100% 100%, oklch(from var(--primary) calc(l - 0.12) c calc(h - 25)), transparent 75%)",
].join(", ")

function AppIcon() {
  return (
    <span className="bg-primary grid size-5 shrink-0 place-items-center rounded-md">
      <svg viewBox="0 0 24 24" className="fill-primary-foreground size-3">
        <path d="M12 2 21 11 12 22 3 11 12 2Z" />
      </svg>
    </span>
  )
}

const TODAY = [
  {
    task: "QA sign-off",
    owner: "Kofi Larbi",
    photo: "/images/people/kofi-larbi.webp",
    done: true,
  },
  {
    task: "Press briefing",
    owner: "Nina Petrova",
    photo: "/images/people/nina-petrova.webp",
    done: true,
  },
  {
    task: "Release notes",
    owner: "Jonas Tamm",
    photo: "/images/people/jonas-tamm.webp",
    swiped: true,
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

function ChecklistVisual() {
  return (
    <div
      role="img"
      aria-label="Today's checklist for the spring release: QA sign-off and the press briefing are done, the release notes are being swiped to done, and support replies and the launch review are still to come."
      className={card}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">Today</span>
        <span className="text-muted-foreground text-xs">Spring release</span>
      </div>
      <ul className="mt-3 flex flex-col gap-1.5">
        {TODAY.map((item) => (
          <li key={item.task} className="relative overflow-hidden rounded-xl">
            {/* Swiping a task to the right uncovers Done underneath it. */}
            {item.swiped ? (
              <span className="bg-primary text-primary-foreground absolute inset-y-0 left-0 flex w-24 items-center gap-1 rounded-xl pl-3 text-xs font-medium">
                <Check className="size-3.5" />
                Done
              </span>
            ) : null}
            <span
              className={cn(
                "bg-background relative flex h-11 items-center gap-3 rounded-xl border px-3",
                item.swiped && "translate-x-19 shadow-sm"
              )}
            >
              {item.done ? (
                <span className="bg-primary text-primary-foreground grid size-4.5 shrink-0 place-items-center rounded-full">
                  <Check className="size-2.5" />
                </span>
              ) : (
                <span className="border-muted-foreground/50 size-4.5 shrink-0 rounded-full border-[1.5px]" />
              )}
              <span className={cn("min-w-0 flex-1 truncate", item.done && "text-muted-foreground")}>
                {item.task}
              </span>
              {item.due ? (
                <span className="text-muted-foreground text-xs tabular-nums">{item.due}</span>
              ) : null}
              <Avatar name={item.owner} photo={item.photo} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const WEEK = [
  { day: "Mon", date: "11", task: "Code freeze", owner: "Kofi" },
  { day: "Tue", date: "12", task: "Store listings", owner: "Hana" },
  { day: "Wed", date: "13", task: "Press briefing", owner: "Nina", moved: true },
  { day: "Thu", date: "14", task: "Launch day", owner: "Amara", moved: true, launch: true },
  { day: "Fri", date: "15", task: "First-day numbers", owner: "Mateo", moved: true },
]

function TimelineVisual() {
  return (
    <div
      role="img"
      aria-label="Launch week, Monday 11 to Friday 15. Launch day moved to Thursday, and the press briefing, launch day and the first-day numbers each moved one day with it."
      className={card}
    >
      <div className="bg-accent text-accent-foreground flex gap-2.5 rounded-xl px-3 py-2.5 text-xs">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-px size-3.5 shrink-0"
        >
          <path d="M2.5 8h10M9.5 5l3 3-3 3" />
        </svg>
        <p>
          <span className="font-medium">Launch day moved to Thursday.</span> 3 tasks moved with it,
          and their owners know.
        </p>
      </div>
      <ol className="mt-3 flex flex-col gap-0.5">
        {WEEK.map((entry) => (
          <li
            key={entry.date}
            className={cn(
              "flex items-center gap-3 rounded-xl px-2 py-1.5",
              entry.launch && "bg-muted"
            )}
          >
            <span className="flex w-8 shrink-0 flex-col items-center leading-tight">
              <span className="text-muted-foreground text-[0.625rem] font-medium">{entry.day}</span>
              <span className="font-semibold tabular-nums">{entry.date}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{entry.task}</span>
              <span className="text-muted-foreground block text-xs">{entry.owner}</span>
            </span>
            {entry.moved ? (
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[0.625rem] font-medium",
                  entry.launch ? "bg-primary text-primary-foreground" : "bg-muted"
                )}
              >
                +1 day
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  )
}

function NudgeVisual() {
  return (
    <div
      role="img"
      aria-label="A notification at 09:05: store listings is running late. Hana has it, and it was due at 09:00. Buttons nudge Hana or move the task to 09:30."
      className="bg-primary flex w-full max-w-sm flex-col gap-2 rounded-3xl p-3 pt-5 text-sm shadow-sm"
      style={{ backgroundImage: WALLPAPER }}
    >
      <p className="text-primary-foreground pb-2 text-center text-4xl font-medium tracking-[-0.035em] tabular-nums">
        09:05
      </p>
      <div className="bg-background/85 text-foreground rounded-2xl p-3 shadow-sm backdrop-blur-md">
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <AppIcon />
          <span className="text-foreground font-medium">Kite</span>
          <span className="ml-auto">now</span>
        </div>
        <p className="mt-2 font-semibold">Store listings is running late</p>
        <p className="text-muted-foreground mt-0.5 text-pretty">
          Hana has it, and it was due at 09:00. The launch goes live at 10:00.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium">
          <span className="bg-muted rounded-xl py-2 text-center">Nudge Hana</span>
          <span className="bg-muted rounded-xl py-2 text-center">Move to 09:30</span>
        </div>
      </div>
      <div className="bg-background/70 text-foreground flex items-center gap-2.5 rounded-2xl p-3 backdrop-blur-md">
        <AppIcon />
        <p className="min-w-0 flex-1 truncate text-xs">
          <span className="font-medium">QA sign-off is done.</span> Kofi, 35m ago
        </p>
      </div>
    </div>
  )
}

const WAITING = [
  { task: "Release notes", change: "Marked done", time: "09:41" },
  { task: "Support replies", change: "Handed to Yusuf", time: "09:43" },
  { task: "Store listings", change: "Comment added", time: "09:44" },
]

function OfflineVisual() {
  return (
    <div
      role="img"
      aria-label="Offline, with 3 changes waiting to sync: release notes marked done, support replies handed to Yusuf, and a comment on store listings."
      className={card}
    >
      <div className="bg-muted flex gap-2.5 rounded-xl px-3 py-2.5 text-xs">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          className="text-muted-foreground mt-px size-3.5 shrink-0"
        >
          <path d="M2 2l12 12M5.2 4.6A4.5 4.5 0 0 1 12.4 8.3a2.8 2.8 0 0 1 1.3 4M11 13H4.5a3 3 0 0 1-.7-5.9" />
        </svg>
        <p>
          <span className="font-medium">You are offline.</span> 3 changes will sync when you are
          back.
        </p>
      </div>
      <ul className="mt-2 flex flex-col">
        {WAITING.map((item) => (
          <li key={item.task} className="flex items-center gap-3 border-b py-2.5 last:border-b-0">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{item.task}</span>
              <span className="text-muted-foreground block truncate text-xs">{item.change}</span>
            </span>
            <span className="text-muted-foreground text-xs tabular-nums">{item.time}</span>
            {/* A dashed ring means saved on the phone but not synced yet. */}
            <span className="border-muted-foreground/60 size-4 shrink-0 rounded-full border-[1.5px] border-dashed" />
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-2 text-xs">Last synced at 09:38</p>
    </div>
  )
}

const UP_NEXT = [
  { time: "11:00", task: "Blog post and email", owner: "Jonas" },
  { time: "13:00", task: "Support office hours", owner: "Yusuf" },
  { time: "17:00", task: "Launch review", owner: "Freya" },
]

function WidgetsVisual() {
  const done = 5
  const total = 7
  return (
    <div
      role="img"
      aria-label="Home screen widgets: the spring release is 5 of 7 done, and up next are the blog post and email at 11:00, support office hours at 13:00 and the launch review at 17:00."
      className="bg-primary grid w-full max-w-sm grid-cols-2 gap-3 rounded-3xl p-4 text-sm shadow-sm"
      style={{ backgroundImage: WALLPAPER }}
    >
      <div className="bg-background/90 text-foreground flex aspect-square flex-col justify-between rounded-2xl p-3 shadow-sm backdrop-blur-md">
        <span className="text-muted-foreground text-xs font-medium">Spring release</span>
        <svg viewBox="0 0 36 36" className="size-14 -rotate-90">
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            strokeWidth="4"
            className="stroke-foreground/15"
          />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${(done / total) * 100} 100`}
            className="stroke-primary"
          />
        </svg>
        <span className="text-xs font-semibold">
          {done} of {total} done
        </span>
      </div>
      {/* Four app icons share the row with the small widget, as on a home screen. */}
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((icon) => (
          <span key={icon} className="bg-background/25 aspect-square rounded-2xl" />
        ))}
      </div>
      <div className="bg-background/90 text-foreground col-span-2 rounded-2xl p-3 shadow-sm backdrop-blur-md">
        <div className="text-muted-foreground flex items-center justify-between text-xs font-medium">
          <span>Up next</span>
          <span>Launch day</span>
        </div>
        <ul className="mt-2 flex flex-col gap-1.5">
          {UP_NEXT.map((item) => (
            <li key={item.time} className="flex items-center gap-2.5">
              <span className="text-muted-foreground w-9 text-xs tabular-nums">{item.time}</span>
              <span className="bg-primary h-4 w-0.5 shrink-0 rounded-full" />
              <span className="min-w-0 flex-1 truncate font-medium">{item.task}</span>
              <span className="text-muted-foreground text-xs">{item.owner}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const FEATURES = [
  {
    id: "checklist",
    title: "Tick off tasks with one thumb",
    description:
      "Today shows what is due and who owns it. Swipe a task to finish it, and the whole team sees it at once.",
    visual: <ChecklistVisual />,
  },
  {
    id: "timeline",
    title: "Move a date and the plan follows",
    description:
      "See launch week day by day. When a date moves, every task that depends on it moves too, and each owner hears about their new date.",
    visual: <TimelineVisual />,
  },
  {
    id: "nudges",
    title: "A nudge the moment something slips",
    description:
      "When a task runs late, you and its owner hear about it, with the fix one tap away right in the notification.",
    visual: <NudgeVisual />,
  },
  {
    id: "offline",
    title: "Works when the signal does not",
    description:
      "Tick off tasks and leave comments on a plane or in a basement venue. Kite keeps them on the phone and syncs them when you are back.",
    visual: <OfflineVisual />,
  },
  {
    id: "widgets",
    title: "Launch day on your home screen",
    description:
      "Add a widget for your progress or for what comes next. It updates through the day, so a glance is often enough.",
    visual: <WidgetsVisual />,
  },
]

/* ─── Setup, one phone screen per tab ──────────────────────────────────────── */

function SetupPhone({
  time,
  title,
  description,
  action,
  children,
}: {
  time: string
  title: string
  description: string
  action: string
  children: ReactNode
}) {
  return (
    <div className="aspect-[71/147] w-56 shrink-0 rounded-[2.3rem] bg-(--bezel) p-[0.45rem] shadow-xl inset-ring shadow-black/15 inset-ring-white/15 [--bezel:var(--foreground)] dark:[--bezel:oklch(from_var(--background)_calc(l*0.5)_c_h)]">
      <div className="bg-background text-foreground relative flex size-full flex-col overflow-hidden rounded-[1.85rem] text-left">
        <span className="absolute top-2 left-1/2 h-5 w-[28%] -translate-x-1/2 rounded-full bg-(--bezel)" />
        <div className="flex h-10 shrink-0 items-center justify-between px-5 pt-0.5 text-[0.8125rem] font-semibold tabular-nums">
          <span>{time}</span>
          <svg viewBox="0 0 40 12" className="h-2.5 w-auto fill-current">
            <rect x="0" y="8" width="3" height="4" rx="0.8" />
            <rect x="4.5" y="5.7" width="3" height="6.3" rx="0.8" />
            <rect x="9" y="3.3" width="3" height="8.7" rx="0.8" />
            <rect x="13.5" y="1" width="3" height="11" rx="0.8" />
            <rect
              x="20.5"
              y="1.5"
              width="17"
              height="9"
              rx="2.6"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.4"
            />
            <rect x="22.2" y="3.2" width="11" height="5.6" rx="1.4" />
          </svg>
        </div>
        <div className="flex flex-1 flex-col px-4 pt-3 pb-7">
          <p className="text-lg leading-tight font-semibold tracking-tight">{title}</p>
          <p className="text-muted-foreground mt-1 text-xs">{description}</p>
          <div className="mt-4 flex flex-col gap-2">{children}</div>
          <div className="mt-auto pt-3">
            <span className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground grid h-10 place-items-center rounded-xl text-[0.8125rem] font-semibold">
              {action}
            </span>
          </div>
        </div>
        <span className="bg-foreground absolute bottom-2 left-1/2 h-1 w-1/3 -translate-x-1/2 rounded-full" />
      </div>
    </div>
  )
}

const LAUNCHES = [
  { name: "Spring release", when: "Today", done: 3, tasks: 7 },
  { name: "Pricing change", when: "May 28", done: 2, tasks: 9 },
  { name: "Mobile beta", when: "Jun 11", done: 0, tasks: 12 },
]

function SignInScreen() {
  return (
    <SetupPhone
      time="08:12"
      title="Welcome back, Amara"
      description="Synced from the web app"
      action="Continue"
    >
      {LAUNCHES.map((launch) => (
        <div key={launch.name} className="rounded-xl border p-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[0.8125rem] font-medium">{launch.name}</span>
            <span className="text-muted-foreground shrink-0 text-[0.6875rem]">{launch.when}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="bg-muted h-1 flex-1 rounded-full">
              <div
                className="bg-primary h-full rounded-full"
                style={{ width: `${(launch.done / launch.tasks) * 100}%` }}
              />
            </div>
            <span className="text-muted-foreground shrink-0 text-[0.6875rem] tabular-nums">
              {launch.done} of {launch.tasks}
            </span>
          </div>
        </div>
      ))}
    </SetupPhone>
  )
}

const NUDGE_CHOICES = ["Everything", "My tasks and anything late", "Launch day only"]
const CHOSEN = "My tasks and anything late"

function NudgesScreen() {
  return (
    <SetupPhone
      time="08:13"
      title="What should reach you?"
      description="For Spring release"
      action="Turn on nudges"
    >
      {NUDGE_CHOICES.map((choice) => (
        <div
          key={choice}
          className={cn(
            "flex items-center gap-2.5 rounded-xl border p-2.5 text-[0.8125rem]",
            choice === CHOSEN && "border-primary bg-accent text-accent-foreground font-medium"
          )}
        >
          <span
            className={cn(
              "grid size-4 shrink-0 place-items-center rounded-full border-[1.5px]",
              choice === CHOSEN ? "border-primary" : "border-muted-foreground/50"
            )}
          >
            {choice === CHOSEN ? <span className="bg-primary size-2 rounded-full" /> : null}
          </span>
          {choice}
        </div>
      ))}
      <div className="bg-muted mt-2 flex items-center justify-between gap-2 rounded-xl p-2.5">
        <span>
          <span className="block text-[0.8125rem] font-medium">Quiet hours</span>
          <span className="text-muted-foreground block text-[0.6875rem]">22:00 to 07:00</span>
        </span>
        <span className="bg-primary relative h-5 w-9 shrink-0 rounded-full">
          <span className="bg-primary-foreground absolute top-0.5 right-0.5 size-4 rounded-full shadow-sm" />
        </span>
      </div>
    </SetupPhone>
  )
}

const OWNERS = [
  {
    name: "Kofi Larbi",
    task: "QA sign-off",
    photo: "/images/people/kofi-larbi.webp",
    onKite: true,
  },
  {
    name: "Nina Petrova",
    task: "Press briefing",
    photo: "/images/people/nina-petrova.webp",
    onKite: true,
  },
  { name: "Hana Kim", task: "Store listings", photo: "/images/people/hana-kim.webp" },
  { name: "Yusuf Demir", task: "Support replies", photo: "/images/people/yusuf-demir.webp" },
  { name: "Freya Holm", task: "Launch review", photo: "/images/people/freya-holm.webp" },
]

function OwnersScreen() {
  const invites = OWNERS.filter((owner) => !owner.onKite).length
  return (
    <SetupPhone
      time="08:14"
      title="Bring your owners"
      description="Until they join, they get nudges by email."
      action={`Send ${invites} invites`}
    >
      <ul className="-mt-1 flex flex-col">
        {OWNERS.map((owner) => (
          <li key={owner.name} className="flex items-center gap-2.5 border-b py-1 last:border-b-0">
            <Avatar name={owner.name} photo={owner.photo} className="size-7" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.8125rem] font-medium">{owner.name}</span>
              <span className="text-muted-foreground block truncate text-[0.6875rem]">
                {owner.task}
              </span>
            </span>
            {owner.onKite ? (
              <span className="text-muted-foreground shrink-0 text-[0.6875rem]">On Kite</span>
            ) : (
              <span className="bg-primary text-primary-foreground grid size-4.5 shrink-0 place-items-center rounded-full">
                <Check className="size-2.5" />
              </span>
            )}
          </li>
        ))}
      </ul>
    </SetupPhone>
  )
}

const SETUP = [
  {
    value: "sign-in",
    label: "Sign in",
    title: "Sign in, and your launches are there",
    description:
      "Use the Kite account you already have. Every launch you are part of arrives with its tasks, dates and owners.",
    points: [
      "No second account and nothing to copy over",
      "Changes sync both ways with the web app",
      "Single sign-on works as it does on the web",
    ],
    visual: <SignInScreen />,
  },
  {
    value: "nudges",
    label: "Nudges",
    title: "Choose what reaches you",
    description:
      "Pick how much you hear about each launch. Kite stays quiet about everything else.",
    points: [
      "Everything, your tasks and anything late, or launch day only",
      "A different choice for each launch",
      "Quiet hours keep your nights free",
    ],
    visual: <NudgesScreen />,
  },
  {
    value: "owners",
    label: "Owners",
    title: "Bring every owner along",
    description:
      "Invite the people who own tasks. They see their own work first, wherever they are.",
    points: [
      "Invite by name or with a link",
      "Owners see their own tasks first",
      "Anyone without the app gets nudges by email",
    ],
    visual: <OwnersScreen />,
  },
]

const TESTIMONIALS = [
  {
    quote:
      "I ran our whole launch from the conference floor. Every task I ticked off showed up for the team at once.",
    name: "Lena Okafor",
    role: "Product Marketing Lead, Fernhill",
    image: "/images/people/lena-okafor.webp",
  },
  {
    quote:
      "The nudge about our late store listing came before anyone had noticed. We moved the date with one tap.",
    name: "Tomás Silva",
    role: "Release Manager, Northpeak",
    image: "/images/people/tomas-silva.webp",
  },
  {
    quote: "Offline mode carried us through a flight to our own launch event.",
    name: "Rhea Sato",
    role: "COO, Lumio",
    image: "/images/people/rhea-sato.webp",
  },
  {
    quote: "The widget is the first thing I check on launch morning, before email.",
    name: "Ines Duarte",
    role: "Founder, Brightline",
    image: "/images/people/ines-duarte.webp",
  },
  {
    quote:
      "Support follows the timeline on their phones, so they know when the questions will start.",
    name: "Daniel Okafor",
    role: "Head of Support, Tidewater",
    image: "/images/people/daniel-okafor.webp",
  },
  {
    quote: "I stopped bringing my laptop to launch reviews. The checklist on my phone is enough.",
    name: "Priya Raman",
    role: "CTO, Kestrel",
    image: "/images/people/priya-raman.webp",
  },
  {
    quote:
      "Owners without the app still get every nudge by email, so nobody on the launch is left out.",
    name: "Wen Hao",
    role: "Product Lead, Monolith",
    image: "/images/people/wen-hao.webp",
  },
  {
    quote: "With quiet hours set, I trust the notifications again. If it buzzes, it matters.",
    name: "Sara Lindqvist",
    role: "Operations, Parallax",
    image: "/images/people/sara-lindqvist.webp",
  },
  {
    quote: "Handing a task to someone else takes two taps, even from the back of a taxi.",
    name: "Lena Brandt",
    role: "Operations Lead, Brightline",
    image: "/images/people/lena-brandt.webp",
  },
]

const QUESTIONS = [
  {
    question: "Which phones does the app run on?",
    answer:
      "iPhones with iOS 17 or later and Android phones with Android 10 or later. The same app runs on iPad and Android tablets, with more room for the timeline.",
  },
  {
    question: "Does the app cost extra?",
    answer:
      "No. It comes with every Kite plan, the free one included, and you sign in with the account you already have.",
  },
  {
    question: "Does it stay in sync with the web app?",
    answer:
      "Yes. It is the same workspace, so a task you tick off on your phone is done on the web a moment later, and the other way round.",
  },
  {
    question: "What can I do offline?",
    answer:
      "Open checklists and timelines, tick off tasks and leave comments. Changes sync when you are back online, and if two people changed the same task, Kite shows you both versions.",
  },
  {
    question: "How is our data kept safe on the phone?",
    answer:
      "Launch data is encrypted on the phone and on its way to Kite. Signing out removes it from the phone, and an admin can sign out a lost phone from the web.",
  },
]

/**
 * The site of a mobile app, assembled from FreeUI blocks: phones and store buttons up top, five
 * features beside a pinned picture, setup in three tabs, reviews, questions and the store buttons
 * again at the end. Put your store links in APP_STORE and GOOGLE_PLAY, change the copy through
 * props here, or open a block in components/ to change its layout.
 */
export default function Page() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarFloating
        brand={{ label: "Kite", href: "/" }}
        links={NAVIGATION}
        signIn={{ label: "Web app", href: "#" }}
        cta={{ label: "Get the app", href: "#download" }}
      />
      <main>
        <AppShowcase
          badge={{ label: "New: home screen widgets for launch day", href: "#features" }}
          title="Launch day in your pocket"
          description="Kite puts the checklist, the timeline and every owner on your phone. Tick off tasks between meetings and get a nudge the moment something slips."
          stores={STORES}
          rating={{ value: "4.8", label: "from 2,000 reviews" }}
        />
        <div id="features">
          <ScrollStory
            title="Made for launch day away from your desk"
            description="Use it between meetings, on the train and at the venue, even when the signal drops."
            steps={FEATURES}
          />
        </div>
        <div id="how">
          <FeaturesTabs
            title="Ready for launch day in three steps"
            description="The app is the same Kite your team plans in, so there is nothing to set up twice."
            features={SETUP}
          />
        </div>
        <div id="reviews">
          <TestimonialsWall
            title="Launch days, run from a phone"
            description="Product, marketing and support people on what changed once Kite was on their phones."
            testimonials={TESTIMONIALS}
          />
        </div>
        <div id="faq">
          <FaqAccordion
            title="Questions about the app"
            description="What people ask before they install it."
            items={QUESTIONS}
          />
        </div>
        <div id="download">
          <CtaAurora
            title="Take your next launch with you"
            description="The app is free with every Kite plan, on iOS and Android. Sign in, and your launches are already there."
            actions={STORES.map(({ label, sublabel = label, href, platform }) => ({
              hint: label,
              label: sublabel,
              href,
              icon: <StoreIcon platform={platform} />,
            }))}
          />
        </div>
      </main>
      <FooterColumns tagline="Launch checklists, timelines and owners on iOS and Android." />
    </div>
  )
}
