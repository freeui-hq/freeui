"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { SplitView } from "@/registry/freeui/ui/split-view"

type Draft = {
  id: string
  title: string
  place: string
  author: string
  photo: string
  day: string
  time: string
  body: string[]
}

// What waits for approval at Kite on December 9.
const DRAFTS: Draft[] = [
  {
    id: "post",
    title: "Meet shared timelines",
    place: "Blog",
    author: "Amara Mensah",
    photo: "amara-mensah",
    day: "Dec 15",
    time: "9:00 AM",
    body: [
      "A launch has a hundred dates, and until now every team kept its own. From today they are on one timeline that the whole company can see.",
      "Move launch day, and each task that depends on it moves along. Kite tells the people it touches, and leaves everyone else alone.",
      "We built it with eleven teams who plan launches for a living. All of them asked for fewer meetings about dates.",
      "Shared timelines are in every plan, at no extra cost. Open a launch, choose Share, and your team is in.",
    ],
  },
  {
    id: "email",
    title: "Plan your next launch together",
    place: "Email",
    author: "Mateo Ruiz",
    photo: "mateo-ruiz",
    day: "Dec 15",
    time: "9:30 AM",
    body: [
      "You asked for one place where everyone can see what ships when. It is here.",
      "Shared timelines put every task, owner and date of a launch side by side. When one date moves, the rest follow, and the people who need to know hear about it.",
      "Your launches have one already. Open the latest and take a look.",
    ],
  },
  {
    id: "thread",
    title: "Launch thread",
    place: "X",
    author: "Hana Kim",
    photo: "hana-kim",
    day: "Dec 15",
    time: "10:00 AM",
    body: [
      "Every launch we have ever run slipped because two teams had two dates. So we put them on one timeline.",
      "Drag launch day and watch the rest move with it. Here is how it looks.",
    ],
  },
  {
    id: "case",
    title: "How Fernhill launched in nine days",
    place: "Blog",
    author: "Lena Okafor",
    photo: "lena-okafor",
    day: "Dec 17",
    time: "11:00 AM",
    body: [
      "Fernhill had a date and nothing else. Nine days later it had a new app, a price change and a story in the press.",
      "Their head of product kept one rule: whoever moves a date says why, on the timeline, before they close the tab.",
      "Nobody asked for a status report, because everyone had seen it.",
    ],
  },
  {
    id: "year",
    title: "Your year in launches",
    place: "Email",
    author: "Nina Petrova",
    photo: "nina-petrova",
    day: "Dec 18",
    time: "9:00 AM",
    body: [
      "Twelve months, four launches and one date that moved five times. Here is what your team shipped this year.",
      "Rest well. Next year's timeline is empty, and it can stay that way until January.",
    ],
  },
]

const button =
  "inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:h-11"

export default function SplitViewDemo() {
  const [drafts, setDrafts] = React.useState(DRAFTS)
  const [chosen, setChosen] = React.useState(DRAFTS[0]!.id)
  const [open, setOpen] = React.useState(false)
  const draft = drafts.find((draft) => draft.id === chosen)

  function choose(id: string) {
    setChosen(id)
    setOpen(true)
  }

  /** Takes a draft off the list, and shows the one that follows. */
  function settle(id: string) {
    const index = drafts.findIndex((draft) => draft.id === id)
    const left = drafts.filter((draft) => draft.id !== id)
    setDrafts(left)
    setChosen((left[index] ?? left[index - 1])?.id ?? "")
    setOpen(false)
  }

  return (
    <div className="h-[28rem] w-full max-w-4xl overflow-hidden rounded-2xl border shadow-xs">
      <SplitView
        open={open}
        onOpenChange={setOpen}
        listLabel="Drafts"
        detailLabel="Draft"
        backLabel="Drafts"
        defaultSize={320}
        className="bg-card text-card-foreground"
        list={
          <>
            <h3 className="sticky top-0 bg-card px-5 pt-4 pb-2 text-sm font-medium">
              Waiting for approval{" "}
              <span className="font-normal text-muted-foreground tabular-nums">{drafts.length}</span>
            </h3>
            <ul className="px-2 pb-2">
              {drafts.map(({ id, title, place, author, day }) => (
                <li key={id}>
                  <button
                    type="button"
                    aria-current={id === chosen || undefined}
                    onClick={() => choose(id)}
                    className={cn(
                      "flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-start text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      id === chosen ? "bg-accent" : "hover:bg-muted"
                    )}
                  >
                    <span className="flex w-full items-baseline gap-3">
                      <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{day}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {place} · {author}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {drafts.length ? null : (
              <p className="px-5 text-sm text-muted-foreground">Nothing is waiting.</p>
            )}
          </>
        }
        detail={
          draft ? (
            <article key={draft.id} className="flex min-h-full flex-col p-5 text-sm sm:p-6">
              <h3 className="text-xl font-semibold tracking-tight text-balance">{draft.title}</h3>
              <p className="mt-3 flex items-center gap-2.5 text-muted-foreground">
                <span
                  aria-hidden
                  className="size-7 shrink-0 rounded-full bg-muted bg-cover"
                  style={{ backgroundImage: `url("/images/people/${draft.photo}.webp")` }}
                />
                <span>
                  <span className="font-medium text-foreground">{draft.author}</span> · {draft.place} · {draft.day},{" "}
                  {draft.time}
                </span>
              </p>
              <div className="my-5 flex max-w-prose flex-col gap-3 leading-6 text-pretty">
                {draft.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-auto flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => settle(draft.id)}
                  className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => settle(draft.id)}
                  className={cn(button, "border bg-background hover:bg-muted")}
                >
                  Ask for changes
                </button>
              </div>
            </article>
          ) : (
            <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-sm">
              <p className="text-muted-foreground">You have been through them all.</p>
              <button
                type="button"
                onClick={() => {
                  setDrafts(DRAFTS)
                  setChosen(DRAFTS[0]!.id)
                }}
                className={cn(button, "border bg-background hover:bg-muted")}
              >
                Start again
              </button>
            </div>
          )
        }
      />
    </div>
  )
}
