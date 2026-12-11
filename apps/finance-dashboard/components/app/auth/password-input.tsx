"use client"

import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import { AnimatedInput, type AnimatedInputProps } from "@/components/ui/animated-input"

/** A field for a password, with a button that shows it. */
export function PasswordInput(props: Omit<AnimatedInputProps, "type" | "trailing">) {
  const [shown, setShown] = React.useState(false)
  const Icon = shown ? EyeOff : Eye
  return (
    <AnimatedInput
      {...props}
      type={shown ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      trailing={
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          title={shown ? "Hide password" : "Show password"}
          onClick={() => setShown(!shown)}
          className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Icon aria-hidden strokeWidth={1.75} className="size-4" />
        </button>
      }
    />
  )
}
