"use client"

import * as React from "react"

import { AsyncButton, type AsyncButtonStatus } from "@/registry/freeui/ui/async-button"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

export interface WaitlistSignupProps {
  title?: string
  description?: string
  placeholder?: string
  buttonLabel?: string
  successLabel?: string
  /** People already on the list, the real number. It goes up by one when someone joins. Hidden until you pass it. */
  count?: number | null
  /** Line after the count. */
  countLabel?: string
  /** Small print under the form. */
  note?: string
  /** Send the address to your backend. Reject to show an error. The default only pretends. */
  onJoin?: (email: string) => Promise<unknown>
}

// Initials stand for the people waiting, so no one's face is borrowed to make the list look longer.
const AVATARS = [
  { initials: "WH", hue: 0 },
  { initials: "SL", hue: 70 },
  { initials: "DO", hue: -60 },
  { initials: "PR", hue: 140 },
]

const pretendToJoin = () => new Promise((resolve) => setTimeout(resolve, 1200))

/**
 * A waitlist form: an email field and a button that shows its progress and, once you pass the
 * real number, a count of people already waiting that ticks up when someone joins.
 */
export function WaitlistSignup({
  title = "Get Kite before your next launch",
  description = "We open the beta to a few teams every week. Leave your work email and we will send an invite as soon as there is room.",
  placeholder = "you@company.com",
  buttonLabel = "Join the waitlist",
  successLabel = "You're on the list",
  count = null,
  countLabel = "people are waiting",
  note = "One email when your invite is ready. Nothing else.",
  onJoin = pretendToJoin,
}: WaitlistSignupProps) {
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [error, setError] = React.useState<string | null>(null)
  const [joined, setJoined] = React.useState(0)
  const fieldId = React.useId()
  const errorId = `${fieldId}error`

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "pending" || status === "success") return
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim()
    setError(null)
    setStatus("pending")
    try {
      await onJoin(email)
      setJoined(1)
      setStatus("success")
    } catch {
      setStatus("error")
      setError("That did not go through. Check the address and try again.")
    }
  }

  return (
    <section className="py-24">
      <div className="mx-auto flex max-w-xl flex-col items-center px-6 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
        <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>

        <form onSubmit={handleSubmit} className="mt-10 flex w-full flex-col gap-2 sm:flex-row">
          <label htmlFor={fieldId} className="sr-only">
            Work email
          </label>
          <input
            id={fieldId}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={placeholder}
            disabled={status === "success"}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={() => {
              if (status === "error") setStatus("idle")
            }}
            className="h-10 min-w-0 flex-1 rounded-full border bg-background px-4 text-sm shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60 aria-invalid:border-destructive"
          />
          <AsyncButton type="submit" status={status} pendingLabel="Joining…" successLabel={successLabel} errorLabel="Try again">
            {buttonLabel}
          </AsyncButton>
        </form>

        <p id={errorId} aria-live="polite" className="mt-3 min-h-5 text-sm text-destructive">
          {error}
        </p>

        {count === null ? null : (
          <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex -space-x-1" aria-hidden>
              {AVATARS.map((avatar) => (
                <span
                  key={avatar.initials}
                  className="grid size-7 place-items-center rounded-full text-[0.625rem] font-semibold text-foreground ring-2 ring-background"
                  style={{ background: `oklch(from var(--primary) calc(l + 0.24) calc(c * 0.4) calc(h + ${avatar.hue}))` }}
                >
                  {avatar.initials}
                </span>
              ))}
            </div>
            <p>
              <NumberTicker value={count + joined} className="font-medium text-foreground" /> {countLabel}
            </p>
          </div>
        )}

        {note ? <p className="mt-4 text-xs text-muted-foreground">{note}</p> : null}
      </div>
    </section>
  )
}
