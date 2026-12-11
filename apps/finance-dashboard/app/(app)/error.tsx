"use client"

import * as React from "react"

import { StartAgain } from "@/components/app/start-again"
import { Button } from "@/components/ui/button"

/** Shows inside the shell when a page throws, with the rest of the app still in reach. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  React.useEffect(() => {
    // Send it to your error reporting service here.
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-semibold tracking-tight">This page could not be shown</h1>
      <p className="mt-2 max-w-md text-sm text-pretty text-muted-foreground">
        Something went wrong while drawing it. Your data is safe. Try again, or pick another page from the menu.
      </p>
      <Button size="lg" className="mt-6" onClick={retry}>
        Try again
      </Button>
      <StartAgain />
    </div>
  )
}
