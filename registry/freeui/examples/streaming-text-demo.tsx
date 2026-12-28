"use client"

import * as React from "react"

import { StreamingText } from "@/registry/freeui/ui/streaming-text"

const QUESTION = "Can we move the Spring release to Friday?"

const ANSWER = `Yes. **Friday, March 19** works for everyone on the launch, and nothing else ships that day. Moving it changes three things:

1. Launch day and its 12 dependent tasks move one day later.
2. The changelog and the customer email go out Friday at 9:00.
3. Everyone on the launch hears about it in \`#spring-release\`.`

// Groups of one, two and three words, each with the space before it, the way a model sends tokens.
const words = ANSWER.match(/\s*\S+/g) ?? []
const CHUNKS: string[] = []
for (let i = 0, size = 1; i < words.length; i += size, size = (size % 3) + 1) {
  CHUNKS.push(words.slice(i, i + size).join(""))
}

export default function StreamingTextDemo() {
  const [sent, setSent] = React.useState(0)
  const [replays, setReplays] = React.useState(0)
  const streaming = sent < CHUNKS.length

  React.useEffect(() => {
    if (sent >= CHUNKS.length) return
    // With reduced motion the first answer arrives whole. Replay still streams, since the
    // visitor asked for it.
    const whole = replays === 0 && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const delay = whole ? 0 : sent === 0 ? 700 : 60 + (sent % 3) * 40
    const timer = window.setTimeout(() => setSent(whole ? CHUNKS.length : sent + 1), delay)
    return () => window.clearTimeout(timer)
  }, [sent, replays])

  return (
    <div className="flex w-full max-w-lg flex-col gap-5 text-sm">
      <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-muted px-4 py-2.5">
        {QUESTION}
      </p>
      <div className="flex gap-3">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="size-3.5">
            <path d="M8 1.5 13 6.5 8 14.5 3 6.5Z" />
          </svg>
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-1">
          <p className="font-medium">Kite Assistant</p>
          <div className="grid">
            <StreamingText
              text={CHUNKS.slice(0, sent).join("")}
              streaming={streaming}
              className="col-start-1 row-start-1"
            />
            {/* The finished answer, invisible, keeps the preview from growing as text arrives. */}
            <StreamingText
              text={ANSWER}
              aria-hidden
              className="invisible col-start-1 row-start-1"
            />
          </div>
          <p aria-live="polite" className="sr-only">
            {streaming ? "Kite Assistant is answering" : "Kite Assistant answered"}
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(0)
              setReplays((count) => count + 1)
            }}
            className="mt-3 inline-flex h-8 items-center gap-1.5 self-start rounded-full border bg-background px-3 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden
              className="size-3.5 text-muted-foreground"
            >
              <path
                d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Replay answer
          </button>
        </div>
      </div>
    </div>
  )
}
