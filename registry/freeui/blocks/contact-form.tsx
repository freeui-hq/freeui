"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { AsyncButton, type AsyncButtonStatus } from "@/registry/freeui/ui/async-button"

export type ContactMessage = {
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export type ContactChannel = { label: string; value: string; href?: string }

export interface ContactFormProps {
  title?: string
  description?: string
  /** Other ways to reach you, shown beside the form. */
  channels?: ContactChannel[]
  topics?: string[]
  /** Send the message to your backend. Reject to show an error. The default only pretends. */
  onSend?: (message: ContactMessage) => Promise<unknown>
  /** Small print next to the button. */
  note?: string
}

const CHANNELS: ContactChannel[] = [
  { label: "Sales", value: "Book a 20-minute call", href: "#" },
  { label: "Support", value: "Help center and system status", href: "#" },
  { label: "Replies", value: "Within one working day, from a person on the team" },
]

const EASE = [0.22, 1, 0.36, 1] as const
const pretendToSend = () => new Promise((resolve) => setTimeout(resolve, 1200))

const fieldClass =
  "w-full rounded-xl border bg-background px-3.5 text-sm shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60"

/** A visible label tied to its control. The control is rendered by children, given the id. */
function Field({
  label,
  optional,
  children,
}: {
  label: string
  optional?: boolean
  children: (id: string) => React.ReactNode
}) {
  const id = React.useId()
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {optional ? <span className="text-muted-foreground font-normal"> (optional)</span> : null}
      </label>
      {children(id)}
    </div>
  )
}

/**
 * A contact section: ways to reach the team beside a short form whose button shows its
 * progress, and a confirmation in place of the form once the message is sent.
 */
export function ContactForm({
  title = "Talk to the team",
  description = "Questions about plans, security or a launch you have coming up? Write to us and someone who works on Kite will reply.",
  channels = CHANNELS,
  topics = ["Sales", "Support", "Partnerships", "Press"],
  onSend = pretendToSend,
  note = "We only use your details to reply.",
}: ContactFormProps) {
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [error, setError] = React.useState<string | null>(null)
  const [sentTo, setSentTo] = React.useState<{ name: string; email: string } | null>(null)
  const reduce = useReducedMotion()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "pending") return
    const data = new FormData(event.currentTarget)
    const message: ContactMessage = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      company: String(data.get("company") ?? "").trim(),
      topic: String(data.get("topic") ?? ""),
      message: String(data.get("message") ?? "").trim(),
    }
    setError(null)
    setStatus("pending")
    try {
      await onSend(message)
      setStatus("success")
      // Let the button's check mark land before the form gives way to the confirmation.
      window.setTimeout(
        () => setSentTo({ name: message.name, email: message.email }),
        reduce ? 0 : 900
      )
    } catch {
      setStatus("error")
      setError("Your message did not go through. Check your connection and try again.")
    }
  }

  const swap = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 12, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -8, filter: "blur(4px)" },
      }

  return (
    <section className="py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="text-muted-foreground max-w-md text-lg text-pretty">{description}</p>
          <dl className="mt-6 flex flex-col gap-5 border-t pt-6 text-sm">
            {channels.map((channel) => (
              <div key={channel.label} className="flex flex-col gap-1">
                <dt className="text-muted-foreground">{channel.label}</dt>
                <dd className="font-medium">
                  {channel.href ? (
                    <a
                      href={channel.href}
                      className="focus-visible:ring-ring/50 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]"
                    >
                      {channel.value}
                    </a>
                  ) : (
                    channel.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-card rounded-3xl border p-6 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {sentTo ? (
              <motion.div
                key="sent"
                {...swap}
                transition={{ duration: 0.4, ease: EASE }}
                className="flex min-h-80 flex-col items-center justify-center gap-4 text-center"
                role="status"
              >
                <span className="bg-primary text-primary-foreground grid size-12 place-items-center rounded-full">
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-6">
                    <path
                      d="m3.5 8.5 3 3 6-7"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <p className="text-xl font-medium tracking-tight">
                  Thanks, {sentTo.name.split(" ")[0] || "there"}.
                </p>
                <p className="text-muted-foreground max-w-sm text-pretty">
                  We will reply to{" "}
                  <span className="text-foreground font-medium">{sentTo.email}</span> within one
                  working day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSentTo(null)
                    setStatus("idle")
                  }}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 mt-2 rounded-full px-4 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                {...swap}
                transition={{ duration: 0.3, ease: EASE }}
                onSubmit={handleSubmit}
              >
                <fieldset disabled={status === "success"} className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name">
                    {(id) => (
                      <input
                        id={id}
                        name="name"
                        required
                        autoComplete="name"
                        className={`${fieldClass} h-10`}
                      />
                    )}
                  </Field>
                  <Field label="Work email">
                    {(id) => (
                      <input
                        id={id}
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        className={`${fieldClass} h-10`}
                      />
                    )}
                  </Field>
                  <Field label="Company" optional>
                    {(id) => (
                      <input
                        id={id}
                        name="company"
                        autoComplete="organization"
                        className={`${fieldClass} h-10`}
                      />
                    )}
                  </Field>
                  <Field label="Topic">
                    {(id) => (
                      <div className="relative">
                        <select
                          id={id}
                          name="topic"
                          defaultValue={topics[0]}
                          className={`${fieldClass} h-10 appearance-none pr-9`}
                        >
                          {topics.map((topic) => (
                            <option key={topic}>{topic}</option>
                          ))}
                        </select>
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden
                          className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                        >
                          <path
                            d="m4 6 4 4 4-4"
                            stroke="currentColor"
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Message">
                      {(id) => (
                        <textarea
                          id={id}
                          name="message"
                          required
                          rows={5}
                          placeholder="What are you working on, and how can we help?"
                          className={`${fieldClass} resize-y py-2.5`}
                        />
                      )}
                    </Field>
                  </div>
                </fieldset>
                <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-muted-foreground text-xs">{note}</p>
                  <AsyncButton
                    type="submit"
                    status={status}
                    pendingLabel="Sending…"
                    successLabel="Message sent"
                    errorLabel="Try again"
                    className="self-start sm:self-auto"
                  >
                    Send message
                  </AsyncButton>
                </div>
                <p aria-live="polite" className="text-destructive mt-3 min-h-5 text-sm">
                  {error}
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
