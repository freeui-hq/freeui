"use client"

import * as React from "react"

import { AnimatedInput } from "@/registry/freeui/ui/animated-input"

function checkEmail(value: string) {
  const email = value.trim()
  if (!email) return "Enter your work email."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Check the address. It should look like mara@kite.dev."
  return undefined
}

export default function AnimatedInputDemo() {
  const [emailError, setEmailError] = React.useState<string>()
  const [showPassword, setShowPassword] = React.useState(false)
  const [created, setCreated] = React.useState(false)
  const emailRef = React.useRef<HTMLInputElement>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const error = checkEmail(String(new FormData(event.currentTarget).get("email") ?? ""))
    setEmailError(error)
    setCreated(!error)
    if (error) emailRef.current?.focus()
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <AnimatedInput label="Full name" name="name" autoComplete="name" defaultValue="Mara Okafor" />
      <AnimatedInput
        ref={emailRef}
        label="Work email"
        name="email"
        type="email"
        autoComplete="email"
        description="We send the launch checklist here."
        error={emailError}
        // Checked when you leave the field; once it shows an error, every change checks again.
        onBlur={(event) => setEmailError(checkEmail(event.target.value))}
        onChange={(event) => {
          if (emailError) setEmailError(checkEmail(event.target.value))
        }}
      />
      <AnimatedInput
        label="Password"
        name="password"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        // Edge adds its own reveal button to password fields; this one replaces it.
        className="[&_input::-ms-reveal]:hidden"
        trailing={
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((shown) => !shown)}
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 grid size-9 place-items-center rounded-lg transition-colors outline-none focus-visible:ring-[3px]"
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
              <path
                d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
              <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth={1.5} />
              {showPassword ? (
                <path d="m2.5 2.5 11 11" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
              ) : null}
            </svg>
          </button>
        }
      />
      <div className="mt-1 flex flex-col">
        <button
          type="submit"
          className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 h-11 rounded-xl text-sm font-medium  transition-colors outline-none focus-visible:ring-[3px]"
        >
          Create account
        </button>
        <p role="status" className="text-muted-foreground text-center text-sm not-empty:pt-3">
          {created ? "Account created. The checklist is on its way." : null}
        </p>
      </div>
    </form>
  )
}
