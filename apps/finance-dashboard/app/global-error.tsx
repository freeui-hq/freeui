"use client"

import * as React from "react"

import { StartAgain } from "@/components/app/start-again"
import { APP_NAME } from "@/lib/config"
import { applyDisplay } from "@/lib/display"

import "./globals.css"

/** Shows when not even the layout around everything could be drawn, so it brings a whole page of its own. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  React.useEffect(() => {
    applyDisplay()
    // Send it to your error reporting service here.
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <title>{APP_NAME}</title>
        <main className="flex min-h-dvh flex-col items-center justify-center p-5 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{APP_NAME} could not be shown</h1>
          <p className="mt-2 max-w-md text-sm text-pretty text-muted-foreground">
            Something went wrong, and there is nothing to show.
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-6 h-9 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Try again
          </button>
          <StartAgain />
        </main>
      </body>
    </html>
  )
}
