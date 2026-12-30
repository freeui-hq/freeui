"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedCheckbox } from "@/registry/freeui/ui/animated-checkbox"
import { HoldButton } from "@/registry/freeui/ui/hold-button"
import { StatusBadge, type StatusTone } from "@/registry/freeui/ui/status-badge"
import { TextDiff } from "@/registry/freeui/ui/text-diff"

/** low reads or does what can be undone, medium writes, high sends, pays, deletes or deploys. */
export type ApprovalRisk = "low" | "medium" | "high"

export type ApprovalStatus = "waiting" | "approved" | "denied" | "expired"

/** One line of the request: To, Subject, Amount. */
export type ApprovalDetail = { label: string; value: string }

export interface ApprovalCardProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children" | "onChange"
> {
  /** What the agent wants to do: "Send the launch email to 1,240 customers". */
  title: string
  /** Who is asking, such as "Kite agent". */
  agent?: string
  /** The tool it would run, in the agent's own words, such as "email.send". Shown in monospace. */
  tool?: string
  /** One line more about it, under the title. */
  summary?: string
  risk?: ApprovalRisk
  /** The facts of the request, in order. */
  details?: ApprovalDetail[]
  /** Why the agent wants to do it. */
  reason?: string
  /** What it would send or write, shown as it is: a draft, a table, a receipt. */
  preview?: React.ReactNode
  /** What it would change, shown as a diff. */
  changes?: { before: string; after: string }
  /** Called on Approve. A promise keeps the card busy; one that rejects brings it back with an error. */
  onApprove: (options: { always: boolean }) => void | Promise<unknown>
  /** Called on Deny, with the reason someone typed, which may be empty. */
  onDeny: (reason: string) => void | Promise<unknown>
  /** Adds Edit, for changing the request before it runs. The app opens its own editor. */
  onEdit?: () => void
  /** Adds "Always allow this tool", whose state goes to onApprove. Never offered at high risk. */
  allowAlways?: boolean
  /** Seconds until the request expires. The countdown runs while it waits, and stops while a decision is saved. */
  expiresIn?: number
  /** Called once the countdown runs out. */
  onExpire?: () => void
  /** Controlled: what has been decided. Left out, the card keeps that itself. */
  status?: ApprovalStatus
  /** Whether Enter approves and Escape denies while focus is inside the card. */
  hotkeys?: boolean
}

const EASE = [0.22, 1, 0.36, 1] as const

const RISK_TONE: Record<ApprovalRisk, StatusTone> = {
  low: "neutral",
  medium: "warning",
  high: "danger",
}

const RISK_WORD: Record<ApprovalRisk, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const button = cn(
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-[background-color,opacity] pointer-coarse:h-11",
  focusRing
)

/** The time left, as people read it: 1:58, then 45s. */
function timeLeft(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return minutes ? `${minutes}:${String(seconds % 60).padStart(2, "0")}` : `${seconds}s`
}

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className="size-4 animate-spin motion-reduce:animate-none"
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
        stroke="currentColor"
        strokeWidth={1.75}
        className="opacity-25"
      />
      <path
        d="M14.25 8A6.25 6.25 0 0 0 8 1.75"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
      />
    </svg>
  )
}

/** The mark on a card that has been decided: a check, a line, or a clock that ran out. */
function Outcome({ status }: { status: ApprovalStatus }) {
  if (status === "approved") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden className="text-primary size-5 shrink-0">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <path
          d="m6.25 10.25 2.5 2.5 5-5.5"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-primary-foreground"
        />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
      className="text-muted-foreground size-5 shrink-0"
    >
      <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth={1.5} />
      {status === "denied" ? (
        <path d="M6.5 10h7" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
      ) : (
        <path
          d="M10 5.75V10l2.75 1.75"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

/**
 * One thing an AI agent wants to do and is waiting on a person for: what it would run, how risky
 * that is, a preview of what it would send or change, and the facts of the request. Approve, or
 * deny it with a reason. Anything high risk has to be held down rather than clicked, and once it is
 * decided the card folds to a single line that says what happened.
 */
export function ApprovalCard({
  title,
  agent,
  tool,
  summary,
  risk = "low",
  details,
  reason,
  preview,
  changes,
  onApprove,
  onDeny,
  onEdit,
  allowAlways = false,
  expiresIn,
  onExpire,
  status: statusProp,
  hotkeys = true,
  className,
  onKeyDown,
  ...props
}: ApprovalCardProps) {
  const id = React.useId()
  const reduce = useReducedMotion() ?? false
  const denyRef = React.useRef<HTMLButtonElement>(null)
  const reasonRef = React.useRef<HTMLTextAreaElement>(null)

  const [decided, setDecided] = React.useState<{ status: ApprovalStatus; reason: string } | null>(
    null
  )
  /** Which decision is on its way to the app. */
  const [pending, setPending] = React.useState<"approve" | "deny" | null>(null)
  const [trouble, setTrouble] = React.useState("")
  const [denying, setDenying] = React.useState(false)
  const [ticked, setTicked] = React.useState(false)
  // What cannot be undone is asked about every time.
  const offersAlways = allowAlways && risk !== "high"
  const always = offersAlways && ticked
  const [said, setSaid] = React.useState("")
  const status = statusProp ?? decided?.status ?? "waiting"
  const waiting = status === "waiting"

  // The countdown. It starts at what the prop says, so the first render is the same everywhere, and
  // starts over if the request is renewed with a new one. A decision on its way to the app stops it,
  // so that one request is never both decided and expired; if the save fails, it goes on.
  const seconds = expiresIn ?? 0
  const [clock, setClock] = React.useState({ from: seconds, left: seconds })
  if (clock.from !== seconds) setClock({ from: seconds, left: seconds })

  const counting = expiresIn !== undefined && waiting && !pending
  React.useEffect(() => {
    if (!counting) return
    const timer = window.setInterval(() => {
      setClock((now) => (now.left <= 0 ? now : { ...now, left: now.left - 1 }))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [counting])

  // The last half minute is worth hearing. The words stay the same throughout, so they are read once.
  const running = waiting && expiresIn !== undefined && clock.left > 0 && clock.left <= 30

  const ranOut = React.useRef(false)
  React.useEffect(() => {
    if (counting && clock.left === 0 && !ranOut.current) {
      ranOut.current = true
      setDecided({ status: "expired", reason: "" })
      setSaid(`The request expired: ${title}`)
      onExpire?.()
    }
  }, [clock.left, counting, title, onExpire])

  function decide(kind: "approve" | "deny", why = "") {
    if (pending || !waiting) return
    setPending(kind)
    setTrouble("")
    Promise.resolve()
      .then(() => (kind === "approve" ? onApprove({ always }) : onDeny(why)))
      .then(() => {
        setPending(null)
        setDenying(false)
        setDecided({ status: kind === "approve" ? "approved" : "denied", reason: why })
        setSaid(kind === "approve" ? `Approved: ${title}` : `Denied: ${title}`)
      })
      .catch(() => {
        setPending(null)
        setTrouble("That did not go through. Nothing was sent. Try again.")
      })
  }

  function openDeny() {
    setDenying(true)
    setTrouble("")
  }

  // Focus goes back to Deny once the reason field closes, rather than to the page.
  const back = React.useRef(false)

  function closeDeny() {
    back.current = true
    setDenying(false)
  }

  // The reason field was asked for, so focus goes to it.
  React.useEffect(() => {
    if (denying) reasonRef.current?.focus()
    else if (back.current) {
      back.current = false
      denyRef.current?.focus()
    }
  }, [denying])

  // The button that was pressed goes with the decision, and focus would go with it to the page.
  const resolvedRef = React.useRef<HTMLDivElement>(null)
  const wasWaiting = React.useRef(waiting)
  React.useEffect(() => {
    if (!waiting && wasWaiting.current && document.activeElement === document.body) {
      resolvedRef.current?.focus()
    }
    wasWaiting.current = waiting
  }, [waiting])

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    onKeyDown?.(event)
    if (!hotkeys || event.defaultPrevented || !waiting || pending) return
    const target = event.target as HTMLElement
    if (event.key === "Escape") {
      event.preventDefault()
      if (denying) closeDeny()
      else openDeny()
      return
    }
    if (event.key !== "Enter" || event.repeat) return
    // A field and a control use Enter themselves, so that Deny with focus on it is never an
    // approval. High risk is held down, never pressed.
    if (target.closest("textarea, input, select, button, a[href], [role='button']")) return
    if (risk === "high") return
    event.preventDefault()
    decide("approve")
  }

  const resolved =
    status === "approved"
      ? `Approved${always ? " · always allow this tool" : ""}`
      : status === "denied"
        ? decided?.reason
          ? `Denied: ${decided.reason}`
          : "Denied"
        : "Expired without a decision"

  const body = details?.length || reason || preview || changes

  return (
    <section
      data-slot="approval-card"
      data-risk={risk}
      data-status={status}
      aria-labelledby={`${id}-title`}
      onKeyDown={handleKeyDown}
      className={cn(
        "bg-card text-card-foreground @container w-full rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {waiting ? (
        <>
          <header className="flex flex-col gap-2 px-5 pt-5 pb-4">
            <div className="flex items-start justify-between gap-3">
              <h2 id={`${id}-title`} className="font-semibold tracking-tight text-pretty">
                {title}
              </h2>
              <StatusBadge tone={RISK_TONE[risk]} size="sm" className="mt-0.5">
                {RISK_WORD[risk]}
              </StatusBadge>
            </div>
            {agent || tool ? (
              <p className="text-muted-foreground flex flex-wrap items-baseline gap-x-2 text-xs">
                {agent ? <span>{agent}</span> : null}
                {tool ? <span className="font-mono [overflow-wrap:anywhere]">{tool}</span> : null}
              </p>
            ) : null}
            {summary ? (
              <p className="text-muted-foreground text-sm text-pretty">{summary}</p>
            ) : null}
          </header>

          {body ? (
            <div className="mx-2 flex flex-col gap-4 rounded-xl bg-muted/60 dark:bg-background/50 p-3">
              {details?.length ? (
                <dl className="flex flex-col gap-2 text-sm">
                  {details.map(({ label, value }) => (
                    <div key={label} className="flex flex-wrap gap-x-3">
                      <dt className="text-muted-foreground w-24 shrink-0">{label}</dt>
                      <dd className="min-w-0 flex-1 [overflow-wrap:anywhere]">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {preview ? (
                <div className="bg-card rounded-lg border px-3 py-2.5 text-sm [overflow-wrap:anywhere]">
                  {preview}
                </div>
              ) : null}
              {changes ? (
                <TextDiff before={changes.before} after={changes.after} className="text-sm" />
              ) : null}
              {reason ? (
                <p className="text-muted-foreground text-sm text-pretty">
                  <span className="text-foreground font-medium">Why: </span>
                  {reason}
                </p>
              ) : null}
            </div>
          ) : null}

          <footer className={cn("flex flex-col gap-3 px-5 pb-5", body && "pt-4")}>
            {offersAlways ? (
              <AnimatedCheckbox
                label="Always allow this tool"
                description="It will run without asking next time."
                checked={always}
                disabled={pending !== null}
                onCheckedChange={setTicked}
              />
            ) : null}

            {denying ? (
              <form
                className="flex flex-col gap-2.5"
                onSubmit={(event) => {
                  event.preventDefault()
                  decide("deny", reasonRef.current?.value.trim() ?? "")
                }}
              >
                <label htmlFor={`${id}-reason`} className="text-sm font-medium">
                  Why not? <span className="text-muted-foreground font-normal">Optional.</span>
                </label>
                <textarea
                  ref={reasonRef}
                  id={`${id}-reason`}
                  rows={2}
                  placeholder="Hold this until Lena has read the draft"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault()
                      decide("deny", event.currentTarget.value.trim())
                    }
                  }}
                  className={cn(
                    "bg-background placeholder:text-muted-foreground w-full resize-none rounded-xl border px-3 py-2 text-base sm:text-sm",
                    "focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]"
                  )}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={closeDeny}
                    className={cn(
                      button,
                      "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    Keep waiting
                  </button>
                  <button
                    type="submit"
                    disabled={pending !== null}
                    className={cn(
                      button,
                      "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 flex-1 border disabled:opacity-50 @sm:flex-none"
                    )}
                  >
                    {pending === "deny" ? <Spinner /> : null}
                    Deny
                  </button>
                </div>
              </form>
            ) : null}

            {trouble ? (
              <p role="alert" className="text-destructive text-sm text-pretty">
                {trouble}
              </p>
            ) : null}

            {denying ? null : (
              <div className="flex flex-wrap items-center justify-end gap-2">
                {expiresIn === undefined ? null : (
                  <p className="text-muted-foreground w-full text-xs tabular-nums @sm:me-auto @sm:w-auto">
                    Expires in {timeLeft(clock.left)}
                  </p>
                )}
                {onEdit ? (
                  <button
                    type="button"
                    disabled={pending !== null}
                    onClick={onEdit}
                    className={cn(
                      button,
                      "text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                    )}
                  >
                    Edit
                  </button>
                ) : null}
                <button
                  ref={denyRef}
                  type="button"
                  disabled={pending !== null}
                  aria-keyshortcuts={hotkeys ? "Escape" : undefined}
                  onClick={openDeny}
                  className={cn(
                    button,
                    "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 flex-1 border disabled:opacity-50 @sm:flex-none"
                  )}
                >
                  Deny
                </button>
                {risk === "high" ? (
                  <HoldButton
                    // A hold that the app could not save starts over, rather than staying confirmed.
                    key={trouble}
                    disabled={pending !== null}
                    resetAfter={null}
                    confirmedLabel="Approving"
                    againLabel="Press again to approve"
                    onConfirm={() => decide("approve")}
                    className="w-full @sm:w-auto"
                  >
                    {pending === "approve" ? <Spinner /> : null}
                    Hold to approve
                  </HoldButton>
                ) : (
                  <button
                    type="button"
                    disabled={pending !== null}
                    aria-keyshortcuts={hotkeys ? "Enter" : undefined}
                    onClick={() => decide("approve")}
                    // Held down, Enter would approve the next card as well.
                    onKeyDown={(event) => {
                      if (event.repeat) event.preventDefault()
                    }}
                    className={cn(
                      button,
                      "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground flex-1  hover:opacity-90 disabled:opacity-50 @sm:flex-none"
                    )}
                  >
                    {pending === "approve" ? <Spinner /> : null}
                    Approve
                  </button>
                )}
              </div>
            )}
          </footer>
        </>
      ) : (
        <motion.div
          ref={resolvedRef}
          tabIndex={-1}
          className="flex items-start gap-3 px-5 py-4 outline-none"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduce ? { duration: 0.2, y: { duration: 0 } } : { duration: 0.5, ease: EASE }
          }
        >
          <Outcome status={status} />
          <div className="min-w-0 flex-1 text-sm">
            <h2 id={`${id}-title`} className="font-medium text-pretty">
              {resolved}
            </h2>
            <p className="text-muted-foreground text-pretty">{title}</p>
          </div>
        </motion.div>
      )}

      <p role="status" className="sr-only">
        {running ? "Time is running out to decide." : said}
      </p>
    </section>
  )
}
