"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { today, user } from "@/registry/freeui/templates/finance-dashboard/data"
import { AnimatedInput } from "@/registry/freeui/ui/animated-input"
import { HoldButton } from "@/registry/freeui/ui/hold-button"
import { OtpField } from "@/registry/freeui/ui/otp-field"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { toast } from "@/registry/freeui/ui/toast-stack"

const CURRENCIES = [
  { value: "USD", label: "USD $" },
  { value: "EUR", label: "EUR €" },
  { value: "GBP", label: "GBP £" },
]

const REGIONS = [
  { value: "en-US", label: "United States" },
  { value: "en-GB", label: "United Kingdom" },
  { value: "de-DE", label: "Germany" },
  { value: "fr-FR", label: "France" },
  { value: "ja-JP", label: "Japan" },
]

const ALERTS = [
  { name: "large", label: "Large transactions", description: "Anything over $500 on any account.", on: true },
  { name: "bills", label: "Bills due soon", description: "Three days before each due date.", on: true },
  { name: "budgets", label: "Budget alerts", description: "When a category passes 80% of its limit.", on: true },
  { name: "summary", label: "Weekly summary", description: "Every Monday morning, by email.", on: false },
]

/** Two-step sign-in, from off through setting up to on. */
type TwoStep = "off" | "setup" | "on"

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const button = cn(
  "inline-flex h-9 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors",
  focusRing
)
const primary = cn(button, "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90")
const outline = cn(button, "border bg-background shadow-xs hover:bg-muted")

const utc = (options: Intl.DateTimeFormatOptions, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })

/** A heading and a line about it beside the settings it covers, stacked on narrow screens. */
function Section({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid gap-4 border-t pt-8 first:border-t-0 first:pt-0 @3xl:grid-cols-[15rem_minmax(0,1fr)] @3xl:gap-10"
    >
      <div>
        <h2 id={`${id}-title`} className="font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-xs">
        {children}
      </div>
    </section>
  )
}

/** A native checkbox in the switch role over a drawn track, so keyboards, forms and screen readers get the real control. */
function Switch({ label, description, ...props }: { label: string; description: string } & React.ComponentProps<"input">) {
  const id = React.useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-medium">
          {label}
        </label>
        <p id={`${id}-description`} className="mt-0.5 text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <span className="relative mt-0.5 h-6 w-10 shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          aria-describedby={`${id}-description`}
          className="peer absolute inset-0 z-10 size-full cursor-pointer appearance-none rounded-full outline-none"
          {...props}
        />
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-muted-foreground/40 transition-colors peer-checked:bg-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 motion-reduce:transition-none"
        />
        <span
          aria-hidden
          className="absolute top-0.5 left-0.5 size-5 rounded-full bg-background shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] peer-checked:translate-x-4 peer-checked:bg-primary-foreground motion-reduce:transition-none dark:bg-foreground dark:peer-checked:bg-primary-foreground"
        />
      </span>
    </div>
  )
}

/**
 * Halcyon's settings: the profile, how money and dates read, which alerts to send, two-step
 * sign-in and closing the account. Nothing is sent anywhere: saving shows a toast. Connect save(),
 * verify() and closeAccount() to your API.
 */
export function SettingsForm() {
  const [errors, setErrors] = React.useState<{ name?: string | undefined; email?: string | undefined }>({})
  const [currency, setCurrency] = React.useState("USD")
  const [region, setRegion] = React.useState("en-US")
  const [twoStep, setTwoStep] = React.useState<TwoStep>("off")
  const otpHintId = React.useId()
  // Ending setup removes the code field or Cancel button that had focus, so focus moves to the button
  // that takes their place instead of falling back to the page.
  const statusButton = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)

  React.useEffect(() => {
    if (refocus.current) statusButton.current?.focus()
    refocus.current = false
  }, [twoStep])

  const example = `${new Intl.NumberFormat(region, { style: "currency", currency }).format(1234.56)} and ${utc(
    { dateStyle: "medium" },
    region
  ).format(Date.parse(today))}`
  const closesOn = utc({ month: "long", day: "numeric", year: "numeric" }).format(Date.parse(today) + 30 * 86_400_000)

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const email = String(form.get("email") ?? "").trim()
    const next = {
      name: name ? undefined : "Enter your name.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : "Enter an email address, such as amara@example.com.",
    }
    setErrors(next)
    if (next.name || next.email) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${next.name ? "name" : "email"}"]`)?.focus()
      return
    }
    toast("Settings saved", { type: "success", description: "Your profile, preferences and alerts are up to date." })
  }

  function endSetup(next: "off" | "on") {
    refocus.current = true
    setTwoStep(next)
  }

  function verify() {
    // Check the code with your auth provider here. Every six-digit code passes in this template.
    endSetup("on")
    toast("Two-step sign-in is on", { type: "success", description: "New devices will ask for a code." })
  }

  function closeAccount() {
    toast(`Your account will close on ${closesOn}`, {
      description: "Sign in before then to keep it.",
      duration: 8000,
      action: { label: "Undo", onClick: () => toast("Your account stays open") },
    })
  }

  return (
    <div className="@container flex flex-col gap-8">
      <form noValidate onSubmit={save} className="flex flex-col gap-8">
        <Section id="profile" title="Profile" description="Your name on statements, and where Halcyon writes to you.">
          <AnimatedInput
            label="Full name"
            name="name"
            autoComplete="name"
            defaultValue={user.name}
            error={errors.name}
            onChange={() => errors.name && setErrors({ ...errors, name: undefined })}
          />
          <AnimatedInput
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={user.email}
            description="Receipts, statements and alerts go here."
            error={errors.email}
            onChange={() => errors.email && setErrors({ ...errors, email: undefined })}
          />
        </Section>

        <Section id="preferences" title="Currency and region" description="How amounts and dates read across Halcyon.">
          <div className="flex flex-col gap-2">
            <p id="currency-label" className="text-sm font-medium">
              Currency
            </p>
            <SegmentedControl
              aria-labelledby="currency-label"
              options={CURRENCIES}
              value={currency}
              onValueChange={setCurrency}
              className="self-start"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="region" className="text-sm font-medium">
              Region
            </label>
            <div className="relative">
              <select
                id="region"
                name="region"
                value={region}
                onChange={(event) => setRegion(event.target.value)}
                className={cn(
                  "h-10 w-full appearance-none rounded-lg border bg-background ps-3 pe-9 text-base shadow-xs sm:text-sm",
                  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                )}
              >
                {REGIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden
                className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              >
                <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Amounts and dates will read like <span className="font-medium text-foreground tabular-nums">{example}</span>.
          </p>
        </Section>

        <Section id="alerts" title="Alerts" description="What Halcyon tells you about, in the app and by email.">
          {ALERTS.map((alert) => (
            <Switch key={alert.name} name={alert.name} label={alert.label} description={alert.description} defaultChecked={alert.on} />
          ))}
        </Section>

        <div className="flex justify-end">
          <button type="submit" className={primary}>
            Save changes
          </button>
        </div>
      </form>

      <Section
        id="security"
        title="Two-step sign-in"
        description="A code from your authenticator app, on top of your password, when you sign in on a new device."
      >
        {twoStep === "setup" ? (
          <>
            <p id={otpHintId} className="text-sm text-muted-foreground">
              Add Halcyon to your authenticator app with the key{" "}
              <span className="font-mono text-foreground">HALC 7Q2M 4XKP 9WDT</span>, then enter the six-digit code it
              shows.
            </p>
            <OtpField autoFocus aria-describedby={otpHintId} onComplete={verify} className="self-start" />
            <div>
              <button type="button" onClick={() => endSetup("off")} className={outline}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-sm">
              <span
                aria-hidden
                className={cn("size-2 rounded-full", twoStep === "on" ? "bg-primary" : "bg-muted-foreground/50")}
              />
              {twoStep === "on" ? "On. New devices ask for a code." : "Off. Your password is all it takes."}
            </p>
            {twoStep === "on" ? (
              <button
                ref={statusButton}
                type="button"
                onClick={() => {
                  setTwoStep("off")
                  toast("Two-step sign-in is off")
                }}
                className={outline}
              >
                Turn off
              </button>
            ) : (
              <button ref={statusButton} type="button" onClick={() => setTwoStep("setup")} className={primary}>
                Turn on
              </button>
            )}
          </div>
        )}
      </Section>

      <Section
        id="danger"
        title="Close account"
        description="Halcyon keeps your data for 30 days in case you change your mind, then deletes it for good."
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-sm text-sm text-muted-foreground">
            Move your money out first. Closing stops every scheduled payment and freezes your cards.
          </p>
          <HoldButton variant="destructive" onConfirm={closeAccount} confirmedLabel="Closing">
            Hold to close account
          </HoldButton>
        </div>
      </Section>
    </div>
  )
}
