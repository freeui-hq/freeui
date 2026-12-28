"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedInput } from "@/registry/freeui/ui/animated-input"
import { AsyncButton, type AsyncButtonStatus } from "@/registry/freeui/ui/async-button"
import { OtpField } from "@/registry/freeui/ui/otp-field"

export type SignInProvider = { label: string; icon?: React.ReactNode; href?: string; onClick?: () => void }

export interface SignInCardProps {
  title?: string
  description?: string
  /** Email a one-time code to the address. Reject to show an error. The default only pretends. */
  onSendCode?: (email: string) => Promise<unknown>
  /** Check the code. Resolve false, or reject, when it does not match. The default accepts 123456. */
  onVerify?: (email: string, code: string) => Promise<boolean | void>
  /** Called once the code is accepted, for example to redirect. */
  onSignedIn?: (email: string) => void
  codeLength?: number
  /** Seconds before a new code can be sent. */
  resendAfter?: number
  /** Other ways in, as buttons under the form. null hides them. */
  providers?: SignInProvider[] | null
  /** Small print at the bottom of the card. null hides it. */
  footer?: React.ReactNode
  className?: string
}

type Step = "email" | "code" | "done"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EASE = [0.22, 1, 0.36, 1] as const
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const pretendToSend = () => wait(900)
const pretendToVerify = async (_email: string, code: string) => {
  await wait(700)
  return code === "123456"
}

const icon = "size-4 shrink-0"
const PROVIDERS: SignInProvider[] = [
  {
    label: "Use a passkey",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden className={icon}>
        <circle cx="8" cy="15" r="4" />
        <path d="m11 12 9-9m-3 3 3 3m-6 0 2 2" />
      </svg>
    ),
  },
  {
    label: "Single sign-on",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden className={icon}>
        <path d="M4 21V5l8-2v18M12 7l8 2v12M8 9v.01M8 13v.01M8 17v.01M16 13v.01M16 17v.01M2 21h20" />
      </svg>
    ),
  },
]

const FOOTER = (
  <>
    By continuing you agree to the{" "}
    <a href="#" className="underline underline-offset-4 hover:text-foreground">
      Terms
    </a>{" "}
    and the{" "}
    <a href="#" className="underline underline-offset-4 hover:text-foreground">
      Privacy Policy
    </a>
    .
  </>
)

/**
 * Passwordless sign-in in one card: an email field, then a one-time code that checks itself
 * once the last digit is in, then a confirmation. The card resizes smoothly between steps.
 */
export function SignInCard({
  title = "Sign in to Kite",
  description = "We email you a code. No password to remember.",
  onSendCode = pretendToSend,
  onVerify = pretendToVerify,
  onSignedIn,
  codeLength = 6,
  resendAfter = 30,
  providers = PROVIDERS,
  footer = FOOTER,
  className,
}: SignInCardProps) {
  const [step, setStep] = React.useState<Step>("email")
  const [email, setEmail] = React.useState("")
  const [emailError, setEmailError] = React.useState<string>()
  const [sending, setSending] = React.useState<AsyncButtonStatus>("idle")
  const [code, setCode] = React.useState("")
  const [codeError, setCodeError] = React.useState<string>()
  const [checking, setChecking] = React.useState(false)
  const [resendIn, setResendIn] = React.useState(0)
  const [height, setHeight] = React.useState<number | "auto">("auto")
  const contentRef = React.useRef<HTMLDivElement>(null)
  const changedStep = React.useRef(false)
  const reduce = useReducedMotion()
  const headingId = React.useId()

  React.useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return
    const observer = new ResizeObserver(() => setHeight(content.offsetHeight))
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    if (resendIn <= 0) return
    const timer = window.setTimeout(() => setResendIn((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  // A step mounts after the last one has left, so focus its first field as it mounts. Not on first
  // load, so the page keeps its focus.
  const focusFirst = React.useCallback((node: HTMLDivElement | null) => {
    if (node && changedStep.current) node.querySelector<HTMLElement>("input, [data-focus-first]")?.focus({ preventScroll: true })
  }, [])

  function go(next: Step) {
    changedStep.current = true
    setStep(next)
  }

  async function sendCode(address: string) {
    setSending("pending")
    try {
      await onSendCode(address)
      setSending("idle")
      setCode("")
      setCodeError(undefined)
      setResendIn(resendAfter)
      // A new code on the code step: the field is empty again and ready for it.
      if (step === "code") contentRef.current?.querySelector("input")?.focus()
      go("code")
    } catch {
      // On the code step the message goes under the code, and the button stays ready to try again.
      if (step === "code") {
        setSending("idle")
        setCodeError("We could not send a new code. Try again in a minute.")
      } else {
        setSending("error")
        setEmailError("We could not send a code. Check the address and try again.")
      }
    }
  }

  async function handleEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending === "pending") return
    const address = String(new FormData(event.currentTarget).get("email") ?? "").trim()
    if (!address) return setEmailError("Enter your work email.")
    if (!EMAIL.test(address)) return setEmailError("Check the address. It should look like name@company.com.")
    setEmail(address)
    setEmailError(undefined)
    await sendCode(address)
  }

  async function verify(value: string) {
    if (checking) return
    setChecking(true)
    setCodeError(undefined)
    try {
      if ((await onVerify(email, value)) === false) throw new Error("The code does not match")
      go("done")
      onSignedIn?.(email)
    } catch {
      setCodeError("That code does not match. Check the latest email, or send a new code.")
    } finally {
      setChecking(false)
    }
  }

  // Both branches share their states; reduced motion swaps steps without sliding.
  const swap = {
    initial: { opacity: 0, x: 16 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -16 },
    transition: reduce ? { duration: 0.15, x: { duration: 0 } } : { duration: 0.3, ease: EASE },
  }
  const minutes = `${Math.floor(resendIn / 60)}:${String(resendIn % 60).padStart(2, "0")}`

  return (
    <section data-slot="sign-in-card" aria-labelledby={headingId} className={cn("px-6 py-24", className)}>
      <motion.div
        initial={false}
        animate={{ height }}
        transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE }}
        className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"
      >
        <div ref={contentRef} className="p-6 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {step === "email" ? (
              <motion.div key="email" {...swap} ref={focusFirst}>
                <h2 id={headingId} className="text-xl font-medium tracking-tight">
                  {title}
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
                <form noValidate onSubmit={handleEmail} className="mt-6 flex flex-col gap-3">
                  <AnimatedInput
                    name="email"
                    type="email"
                    autoComplete="email"
                    label="Work email"
                    defaultValue={email}
                    error={emailError}
                    onChange={() => {
                      if (emailError) setEmailError(undefined)
                      if (sending === "error") setSending("idle")
                    }}
                  />
                  <AsyncButton type="submit" status={sending} pendingLabel="Sending a code…" errorLabel="Try again" className="w-full">
                    Email me a code
                  </AsyncButton>
                </form>
                {providers?.length ? (
                  <>
                    <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="h-px flex-1 bg-border" />
                      or
                      <span className="h-px flex-1 bg-border" />
                    </div>
                    <div className="flex flex-col gap-2">
                      {providers.map((provider) => {
                        const look =
                          "inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border bg-background text-sm font-medium transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        return provider.href ? (
                          <a key={provider.label} href={provider.href} onClick={provider.onClick} className={look}>
                            {provider.icon}
                            {provider.label}
                          </a>
                        ) : (
                          <button key={provider.label} type="button" onClick={provider.onClick} className={look}>
                            {provider.icon}
                            {provider.label}
                          </button>
                        )
                      })}
                    </div>
                  </>
                ) : null}
              </motion.div>
            ) : step === "code" ? (
              <motion.div key="code" {...swap} ref={focusFirst}>
                <h2 id={headingId} className="text-xl font-medium tracking-tight">
                  Check your email
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  We sent a {codeLength}-digit code to <span className="font-medium text-foreground">{email}</span>. It
                  expires in 10 minutes.
                </p>
                <div className="mt-6 flex flex-col items-center gap-3">
                  <OtpField
                    length={codeLength}
                    value={code}
                    onValueChange={(value) => {
                      setCode(value)
                      if (codeError) setCodeError(undefined)
                    }}
                    onComplete={verify}
                    invalid={Boolean(codeError)}
                    aria-describedby={`${headingId}-code-status`}
                  />
                  <p
                    id={`${headingId}-code-status`}
                    aria-live="polite"
                    className={cn("min-h-5 text-center text-sm", codeError ? "text-destructive" : "text-muted-foreground")}
                  >
                    {codeError ?? (checking ? "Checking the code…" : "")}
                  </p>
                </div>
                <div className="mt-4 flex flex-col items-center gap-2 text-sm">
                  {/* aria-disabled rather than disabled, so the button keeps focus while it waits. */}
                  <button
                    type="button"
                    aria-disabled={resendIn > 0 || sending === "pending"}
                    onClick={() => {
                      if (resendIn <= 0 && sending !== "pending") sendCode(email)
                    }}
                    className="rounded-md font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:no-underline"
                  >
                    {sending === "pending" ? "Sending…" : resendIn > 0 ? `Send a new code in ${minutes}` : "Send a new code"}
                  </button>
                  <button
                    type="button"
                    onClick={() => go("email")}
                    className="rounded-md text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    Use a different email
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="done" {...swap} ref={focusFirst} className="flex flex-col items-center py-4 text-center">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-10 text-primary">
                  <circle cx="12" cy="12" r="10.5" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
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
                <h2 id={headingId} tabIndex={-1} data-focus-first className="mt-4 text-xl font-medium tracking-tight outline-none">
                  You&apos;re signed in
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">Welcome back, {email}.</p>
              </motion.div>
            )}
          </AnimatePresence>
          {footer && step === "email" ? <p className="mt-6 text-center text-xs text-muted-foreground">{footer}</p> : null}
        </div>
      </motion.div>
      <p role="status" className="sr-only">
        {step === "code" ? `We sent a code to ${email}.` : step === "done" ? "You're signed in." : ""}
      </p>
    </section>
  )
}
