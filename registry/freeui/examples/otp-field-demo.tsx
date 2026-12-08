"use client"

import * as React from "react"

import { OtpField } from "@/registry/freeui/ui/otp-field"

// Stands in for your server. The right code is 123456.
const verify = (code: string) =>
  new Promise<boolean>((resolve) => setTimeout(() => resolve(code === "123456"), 500))

type Status = "idle" | "checking" | "wrong" | "right"

const HINTS: Record<Status, string> = {
  idle: "Enter the 6-digit code we sent you. Try 123456.",
  checking: "Checking the code…",
  wrong: "That code does not match. Try 123456.",
  right: "Code accepted. You are signed in.",
}

const TONES: Record<Status, string> = {
  idle: "text-muted-foreground",
  checking: "text-muted-foreground",
  wrong: "text-destructive",
  right: "font-medium text-foreground",
}

export default function OtpFieldDemo() {
  const [status, setStatus] = React.useState<Status>("idle")
  const latest = React.useRef("")
  const hintId = React.useId()

  async function check(code: string) {
    setStatus("checking")
    const ok = await verify(code)
    // An answer for a code that has since been edited is stale.
    if (latest.current === code) setStatus(ok ? "right" : "wrong")
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <OtpField
        aria-describedby={hintId}
        invalid={status === "wrong"}
        onValueChange={(code) => {
          latest.current = code
          setStatus("idle")
        }}
        onComplete={check}
      />
      <p
        id={hintId}
        aria-live="polite"
        className={`flex min-h-5 items-center gap-1.5 text-center text-sm ${TONES[status]}`}
      >
        {status === "right" ? (
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="text-primary size-4">
            <path
              d="m3.5 8.5 3 3 6-7"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
        {HINTS[status]}
      </p>
    </div>
  )
}
