"use client"

import * as React from "react"

import { AiAnswer, type AnswerSource } from "@/registry/freeui/blocks/ai-answer"

const SOURCES: AnswerSource[] = [
  {
    id: "1",
    title: "Move a launch date without losing the plan",
    url: "https://help.kite.example/launches/move-a-date",
    site: "Kite Help",
    snippet: "Drag launch day on the timeline and every dependent task moves with it. Kite drafts a note for everyone on the launch.",
  },
  {
    id: "2",
    title: "Say it once: announcing a schedule change",
    url: "https://fieldnotes.example/say-it-once",
    site: "Field Notes",
    snippet: "A short note with the new date beats a long apology. Post it where people saw the first date.",
  },
  {
    id: "3",
    title: "What customers notice when a launch slips by a day",
    url: "https://launchletter.example/one-day-slips",
    site: "Launch Letter",
    snippet: "Readers rarely mind a launch that moves by a day. They mind a date that passes with no word.",
  },
  {
    id: "4",
    title: "Keep support in step on launch day",
    url: "https://teamwire.example/guides/support-on-launch-day",
    site: "Teamwire",
    snippet: "Give support the new date, the customer email and a reply they can paste, before customers hear.",
  },
]

const FIRST = "How should we announce a launch that moves by a day?"

const ANSWERS: Record<string, string> = {
  [FIRST]: `Announce it once, early, and in the places where people saw the first date [1]. A one-day move needs no apology. A short note with the new day and time is enough [2].

1. **Update the launch page first**, so anyone who checks sees the new date [1].
2. **Email only the people who signed up**, with the new time in their time zone [3].
3. **Tell support before customers hear**, so every reply says the same thing [4].

Skip a separate blog post. People notice a date that passes in silence far more than one that moves [2][3].`,
  "What should the email say?": `Three lines are enough: the new date and time, one sentence on why, and where updates will appear [2]. Send it from the address that sent the first announcement, so it lands in the same thread [3].`,
  "Do we need to tell the press?": `Only if a story is already booked. Send each journalist the new embargo time on the day the date moves [2]. A one-day move is rarely news on its own [3].`,
  "When should support hear about it?": `Before anyone outside the launch team. Give them the new date, the customer email and a reply they can paste [4]. Kite can send them the note as soon as launch day moves [1].`,
}

const FOLLOW_UPS = Object.keys(ANSWERS).slice(1)

// Words with the space before them, and each citation in two tokens ("[" then "2]"), sent in groups
// of one, two and three, the way a model streams.
const CHUNKS = Object.fromEntries(
  Object.entries(ANSWERS).map(([question, answer]) => {
    const tokens = answer.match(/\s*\[|\d+\]|\s*[^\s[]+/g) ?? []
    const chunks: string[] = []
    for (let i = 0, size = 1; i < tokens.length; i += size, size = (size % 3) + 1) {
      chunks.push(tokens.slice(i, i + size).join(""))
    }
    return [question, chunks]
  })
)

export default function AiAnswerDemo() {
  const [question, setQuestion] = React.useState(FIRST)
  const [sent, setSent] = React.useState(0)
  // Answers the visitor asked for, with Replay or a follow-up.
  const [asked, setAsked] = React.useState(0)
  const chunks = CHUNKS[question]!
  const streaming = sent < chunks.length

  React.useEffect(() => {
    if (sent >= chunks.length) return
    // With reduced motion the first answer arrives whole. Replays and follow-ups still stream,
    // since the visitor asked for them.
    const whole = asked === 0 && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const delay = whole ? 0 : sent === 0 ? 700 : 60 + (sent % 3) * 40
    const timer = window.setTimeout(() => setSent(whole ? chunks.length : sent + 1), delay)
    return () => window.clearTimeout(timer)
  }, [sent, asked, chunks])

  function ask(next: string) {
    setQuestion(next)
    setSent(0)
    setAsked((count) => count + 1)
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl grid-cols-1 px-4 py-12 sm:px-6 sm:py-16">
      <div className="col-start-1 row-start-1 flex flex-col gap-10">
        <AiAnswer
          question={question}
          answer={chunks.slice(0, sent).join("")}
          sources={SOURCES}
          streaming={streaming}
          followUps={FOLLOW_UPS.filter((followUp) => followUp !== question)}
          onFollowUp={ask}
        />
        <button
          type="button"
          onClick={() => ask(FIRST)}
          className="inline-flex h-8 items-center gap-1.5 self-start rounded-full border bg-background px-3 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 text-muted-foreground">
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
      {/* The first answer, finished and invisible, keeps the preview from growing as text arrives. */}
      <div aria-hidden className="invisible col-start-1 row-start-1 flex flex-col gap-10">
        <AiAnswer question={FIRST} answer={ANSWERS[FIRST]!} sources={SOURCES} followUps={FOLLOW_UPS} />
        <div className="h-8" />
      </div>
    </div>
  )
}
