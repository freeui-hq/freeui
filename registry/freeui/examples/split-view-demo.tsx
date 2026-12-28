"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { SplitView } from "@/registry/freeui/ui/split-view"

type Message = {
  id: string
  subject: string
  from: string
  time: string
  body: string[]
}

// The inbox of someone at Kite on December 9.
const MESSAGES: Message[] = [
  {
    id: "demo",
    subject: "Can we move the demo to Friday?",
    from: "Hana Kim",
    time: "9:42 AM",
    body: [
      "The room is taken on Thursday, and two of the people we want there are away until Friday morning.",
      "Friday at 11 works for everyone I have asked. If it works for you too, I will move it and let them know.",
    ],
  },
  {
    id: "beta",
    subject: "Numbers from the beta",
    from: "Mateo Ruiz",
    time: "9:10 AM",
    body: [
      "The beta is five weeks old today. 240 people have tried the app, and 168 of them open it every working day.",
      "What they ask for most is a widget with their next three tasks. Tomas has a sketch that we could look at on Monday.",
      "The full report is in the launch folder, under Research.",
    ],
  },
  {
    id: "quote",
    subject: "A quote from Fernhill",
    from: "Lena Okafor",
    time: "Yesterday",
    body: [
      "Their head of product said yes. We can use her words on the launch page, with her name and a photo.",
      "“Nobody asks who has the latest date any more.” I would put it right under the timeline.",
      "She would like to see the page before it goes live.",
    ],
  },
  {
    id: "room",
    subject: "A place for the summit",
    from: "Jonas Tamm",
    time: "Yesterday",
    body: [
      "The Ropeworks is holding the 13th and 14th of May for us, and wants an answer by the end of next week.",
      "It seats 300. The other place costs less but seats 180, and last year we had a waiting list.",
    ],
  },
  {
    id: "photos",
    subject: "Photos from Monday",
    from: "Nina Petrova",
    time: "Monday",
    body: [
      "I picked twelve from the shoot. The light is better in the second half, so most of them are from there.",
      "Have a look, and tell me which three go in the post.",
    ],
  },
]

const button =
  "inline-flex h-9 items-center self-start rounded-lg border bg-background px-3.5 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:h-11"

export default function SplitViewDemo() {
  const [messages, setMessages] = React.useState(MESSAGES)
  const [chosen, setChosen] = React.useState(MESSAGES[0]!.id)
  const [open, setOpen] = React.useState(false)
  const message = messages.find(({ id }) => id === chosen)

  /** Takes a message off the list, and shows the one that follows. */
  function archive(id: string) {
    const index = messages.findIndex((message) => message.id === id)
    const left = messages.filter((message) => message.id !== id)
    setMessages(left)
    setChosen((left[index] ?? left[index - 1])?.id ?? "")
    setOpen(false)
  }

  return (
    <div className="h-112 w-full max-w-4xl overflow-hidden rounded-2xl border shadow-xs">
      <SplitView
        open={open}
        onOpenChange={setOpen}
        listLabel="Inbox"
        detailLabel="Message"
        backLabel="Inbox"
        defaultSize={320}
        className="bg-card text-card-foreground"
        list={
          <>
            <h3 className="sticky top-0 bg-card px-5 pt-4 pb-2 text-sm font-medium">
              Inbox <span className="font-normal text-muted-foreground tabular-nums">{messages.length}</span>
            </h3>
            <ul className="px-2 pb-2">
              {messages.map(({ id, subject, from, time }) => (
                <li key={id}>
                  <button
                    type="button"
                    aria-current={id === chosen || undefined}
                    onClick={() => {
                      setChosen(id)
                      setOpen(true)
                    }}
                    className={cn(
                      "flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-start text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      // Which one is open shows only where it is beside the list.
                      id === chosen ? "@2xl/split:bg-accent" : "hover:bg-muted"
                    )}
                  >
                    <span className="flex w-full items-baseline gap-3">
                      <span className="min-w-0 flex-1 truncate font-medium">{from}</span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{time}</span>
                    </span>
                    <span className="w-full truncate text-muted-foreground">{subject}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        }
        detail={
          message ? (
            <article key={message.id} className="flex min-h-full flex-col p-5 text-sm sm:p-6">
              <h3 className="text-xl font-semibold tracking-tight text-balance">{message.subject}</h3>
              <p className="mt-3 flex items-center gap-2.5">
                <span
                  aria-hidden
                  className="size-7 shrink-0 rounded-full bg-muted bg-cover"
                  style={{ backgroundImage: `url("/images/people/${message.from.toLowerCase().replace(" ", "-")}.webp")` }}
                />
                <span className="font-medium">{message.from}</span>
                <span className="text-muted-foreground">{message.time}</span>
              </p>
              <div className="my-5 flex max-w-prose flex-col gap-3 leading-6 text-pretty">
                {message.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <button type="button" onClick={() => archive(message.id)} className={cn(button, "mt-auto")}>
                Archive
              </button>
            </article>
          ) : (
            <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-sm">
              <p className="text-muted-foreground">You have read everything.</p>
              <button
                type="button"
                onClick={() => {
                  setMessages(MESSAGES)
                  setChosen(MESSAGES[0]!.id)
                }}
                className={cn(button, "self-center")}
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
