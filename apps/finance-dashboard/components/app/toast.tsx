import type * as React from "react"

import { toast as show, type ToastOptions } from "@/components/ui/toast-stack"

/** Shows a toast. One with something to press, such as Undo, says to those who only hear it how to get there. */
export function toast(message: React.ReactNode, options: ToastOptions = {}) {
  const { action, description } = options
  // Where nothing can point, there is seldom a keyboard.
  if (!action || !matchMedia("(hover: hover)").matches) return show(message, options)
  const keys = navigator.userAgent.includes("Mac") ? "Option+T" : "Alt+T"
  return show(message, {
    ...options,
    description: (
      <>
        {description} <span className="sr-only">Press {keys}, then Tab, for {action.label}.</span>
      </>
    ),
  })
}

toast.dismiss = show.dismiss
