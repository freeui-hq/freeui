"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedInput } from "@/registry/freeui/ui/animated-input"
import { AsyncButton, type AsyncButtonStatus } from "@/registry/freeui/ui/async-button"

export type NewsletterIssue = { title: string; date: string; dateTime: string; href: string }

export interface NewsletterSignupProps {
  title?: string
  description?: string
  /** The field's label. */
  label?: string
  buttonLabel?: string
  /** Shown in place of the form once the address is in. */
  successTitle?: string
  successDescription?: string
  /** Small print under the form. */
  note?: string
  /** Recent issues beside the form, newest first. null hides the list. */
  issues?: NewsletterIssue[] | null
  /** Send the address to your mailing list. Reject to show an error. The default only pretends. */
  onSubscribe?: (email: string) => Promise<unknown>
  className?: string
}

const ISSUES: NewsletterIssue[] = [
  { title: "How Fernhill runs launch week", date: "Nov 4, 2026", dateTime: "2026-11-04", href: "#" },
  { title: "Timeline view, and three smaller fixes", date: "Oct 7, 2026", dateTime: "2026-10-07", href: "#" },
  { title: "Writing a changelog people read", date: "Sep 2, 2026", dateTime: "2026-09-02", href: "#" },
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EASE = [0.22, 1, 0.36, 1] as const
const pretendToSubscribe = () => new Promise((resolve) => setTimeout(resolve, 900))

/**
 * A newsletter section: an email field with the button inside it, small print, and recent issues
 * beside it. Once the address is in, the form gives way to a confirmation.
 */
export function NewsletterSignup({
  title = "Launch notes, once a month",
  description = "What shipped in Kite, and how other teams plan their launches. Short enough to read with your first coffee.",
  label = "Email",
  buttonLabel = "Subscribe",
  successTitle = "You're subscribed",
  successDescription = "The next issue arrives on the first Tuesday of the month.",
  note = "One email a month. Unsubscribe in one click.",
  issues = ISSUES,
  onSubscribe = pretendToSubscribe,
  className,
}: NewsletterSignupProps) {
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [error, setError] = React.useState<string>()
  const reduce = useReducedMotion()
  const headingId = React.useId()
  const done = status === "success"

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "pending") return
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim()
    if (!email) return setError("Enter your email.")
    if (!EMAIL.test(email)) return setError("Check the address. It should look like name@company.com.")
    setError(undefined)
    setStatus("pending")
    try {
      await onSubscribe(email)
      setStatus("success")
    } catch {
      setStatus("error")
      setError("That did not go through. Try again in a minute.")
    }
  }

  // Both branches start from the same states; reduced motion drops the rise and the drawn check.
  const swap = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: reduce ? { duration: 0.2, y: { duration: 0 } } : { duration: 0.35, ease: EASE },
  }

  return (
    <section data-slot="newsletter-signup" aria-labelledby={headingId} className={cn("py-24", className)}>
      <div
        className={cn(
          "mx-auto grid gap-12 px-6",
          issues?.length ? "max-w-5xl lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center" : "max-w-4xl"
        )}
      >
        <div>
          <h2 id={headingId} className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">{description}</p>
          <div className="mt-8 max-w-md">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div
                  key="done"
                  {...swap}
                  ref={(node: HTMLDivElement | null) => node?.focus({ preventScroll: true })}
                  tabIndex={-1}
                  className="flex items-start gap-3 rounded-xl border bg-card p-4 text-card-foreground outline-none"
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden className="mt-0.5 size-5 shrink-0 text-primary">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
                    <motion.path
                      d="m7.5 12.5 3 3 6-7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.45, delay: 0.15, ease: EASE }}
                    />
                  </svg>
                  <div>
                    <p className="font-medium">{successTitle}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{successDescription}</p>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" {...swap} noValidate onSubmit={handleSubmit}>
                  <AnimatedInput
                    name="email"
                    type="email"
                    autoComplete="email"
                    label={label}
                    error={error}
                    onChange={() => {
                      if (error) setError(undefined)
                      if (status === "error") setStatus("idle")
                    }}
                    trailing={
                      <AsyncButton
                        type="submit"
                        status={status}
                        pendingLabel="Subscribing…"
                        errorLabel="Try again"
                        className="px-4"
                      >
                        {buttonLabel}
                      </AsyncButton>
                    }
                  />
                  {note ? <p className="mt-3 px-3.5 text-xs text-muted-foreground">{note}</p> : null}
                </motion.form>
              )}
            </AnimatePresence>
            <p role="status" className="sr-only">
              {done ? `${successTitle}. ${successDescription}` : ""}
            </p>
          </div>
        </div>

        {issues?.length ? (
          <div className="rounded-2xl border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 p-6 text-card-foreground">
            <h3 className="text-sm font-medium">Recent issues</h3>
            <ul className="mt-2 flex flex-col divide-y">
              {issues.map((issue) => (
                <li key={`${issue.dateTime}-${issue.title}`}>
                  <a
                    href={issue.href}
                    className="group flex flex-col gap-1 rounded-md py-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <time dateTime={issue.dateTime} className="text-xs text-muted-foreground tabular-nums">
                      {issue.date}
                    </time>
                    <span className="text-sm font-medium underline-offset-4 group-hover:underline">{issue.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
