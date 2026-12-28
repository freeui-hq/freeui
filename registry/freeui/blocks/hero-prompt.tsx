"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TextShimmer } from "@/registry/freeui/ui/text-shimmer"
import { TypewriterText } from "@/registry/freeui/ui/typewriter-text"

export type PromptSuggestion = { label: string; prompt: string }

export interface HeroPromptProps {
  title?: string
  description?: string
  /** Example prompts typed into the empty box. */
  examples?: string[]
  /** One-click starting points under the box. They fill it in. */
  suggestions?: PromptSuggestion[]
  /** Where the form goes, with the text as ?prompt=. Leave it out to handle it in onSubmit. */
  action?: string
  onSubmit?: (prompt: string) => void
  /** Accessible name of the send button. */
  submitLabel?: string
  /** Small print under the suggestions. */
  note?: string
  /** Where the words sit: centred over the box, or along the left edge with the box beside them on wide screens. */
  align?: "center" | "start"
  /** A wash of the primary colour behind the top. Off unless this hero is the page's one decoration. */
  glow?: boolean
}

/** One line for the status: collapse whitespace and cut long prompts. */
function shorten(text: string, max = 64) {
  const line = text.replace(/\s+/g, " ").trim()
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line
}

const SUGGESTIONS: PromptSuggestion[] = [
  { label: "Feature launch", prompt: "Launch the new timeline view on Thursday, with a changelog post and an in-app banner" },
  { label: "Pricing change", prompt: "Move to per-seat pricing on the 1st, with an email to every customer a week before" },
  { label: "Private beta", prompt: "Open a private beta for fifty design partners, with a waitlist page and a feedback form" },
  { label: "Conference", prompt: "Announce three features on stage at a conference on the 20th, press release the same hour" },
]

/**
 * A hero built around a prompt box: the empty box types example requests, suggestions fill
 * it in with one click, and Enter sends it. Made for AI products and anything that starts
 * from a sentence.
 */
export function HeroPrompt({
  title = "What are you launching next?",
  description = "Describe it in a sentence. Kite turns it into a checklist, a timeline and a draft announcement your team can start on today.",
  examples = [
    "A pricing page update for Friday, with an email to every customer…",
    "Mobile 3.0 in the App Store on the 14th, press release that morning…",
    "A private beta for fifty design partners, with a waitlist page…",
  ],
  suggestions = SUGGESTIONS,
  action,
  onSubmit,
  submitLabel = "Write the plan",
  note = "Free for small teams. No card needed.",
  align = "center",
  glow = false,
}: HeroPromptProps) {
  const [value, setValue] = React.useState("")
  const [sent, setSent] = React.useState<string | null>(null)
  const textarea = React.useRef<HTMLTextAreaElement>(null)
  const fieldId = React.useId()
  const empty = value.trim().length === 0

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (empty) {
      event.preventDefault()
      return
    }
    if (onSubmit) {
      event.preventDefault()
      onSubmit(value.trim())
    } else if (!action) {
      // No destination yet: show what would happen, so the demo still answers.
      event.preventDefault()
      setSent(value.trim())
    }
  }

  const start = align === "start"
  const words = (
    <>
      <h1 className="text-4xl font-medium tracking-[-0.035em] text-balance sm:text-6xl">{title}</h1>
      <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground">{description}</p>
    </>
  )
  const box = (
    <>
      <form action={action} method="get" onSubmit={handleSubmit} className={cn("mt-10 w-full", start && "lg:mt-0")}>
        <div className="relative rounded-3xl border bg-background p-3 text-left shadow-lg shadow-black/5 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
          <label htmlFor={fieldId} className="sr-only">
            Describe your launch
          </label>
          <textarea
            ref={textarea}
            id={fieldId}
            name="prompt"
            rows={3}
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setSent(null)
            }}
            onKeyDown={(event) => {
              // Enter sends, Shift+Enter adds a line, and nothing fires while an IME is composing.
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }}
            className="block w-full resize-none bg-transparent px-2 py-1.5 text-base outline-none"
          />
          {empty ? (
            <div aria-hidden className="pointer-events-none absolute top-[1.15rem] right-5 left-5 text-base text-muted-foreground">
              <TypewriterText phrases={examples} label="" />
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 pt-2">
            <span className="px-2 text-xs text-muted-foreground">Press Enter to send</span>
            <button
              type="submit"
              aria-label={submitLabel}
              disabled={empty}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground  transition-[opacity,transform] outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95 disabled:opacity-40"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </form>

      <p aria-live="polite" className="mt-4 min-h-6 text-sm">
        {sent ? <TextShimmer>{`Writing a plan for “${shorten(sent)}”`}</TextShimmer> : null}
      </p>

      <div className={cn("mt-2 flex flex-wrap gap-2", !start && "justify-center")}>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.label}
            type="button"
            onClick={() => {
              setValue(suggestion.prompt)
              setSent(null)
              textarea.current?.focus()
            }}
            className="rounded-full border bg-background px-3 py-1.5 text-sm text-muted-foreground shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {suggestion.label}
          </button>
        ))}
      </div>

      {note ? <p className="mt-10 text-sm text-muted-foreground">{note}</p> : null}
    </>
  )

  return (
    <section className="relative isolate overflow-hidden">
      {glow ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(55%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
        />
      ) : null}
      {start ? (
        // Wide screens set the box beside the words; narrower ones stack them along the left edge.
        <div className="mx-auto grid max-w-6xl gap-x-12 px-6 pt-24 pb-24 sm:pt-32 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">{words}</div>
          <div className="lg:col-span-7">{box}</div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-24 pb-24 text-center sm:pt-32">
          {words}
          {box}
        </div>
      )}
    </section>
  )
}
