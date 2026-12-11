"use client"

import * as React from "react"

import { Logo } from "@/components/app/logo"
import { StartAgain } from "@/components/app/start-again"
import { Button } from "@/components/ui/button"

/** Shows when the accounts could not be fetched, or the shell around every page could not be drawn. */
export default function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  React.useEffect(() => {
    // Send it to your error reporting service here.
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-5 text-center">
      <Logo />
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">We could not open your accounts</h1>
      <p className="mt-2 max-w-md text-sm text-pretty text-muted-foreground">
        Nothing is lost. Check that you are online, and try again.
      </p>
      <Button size="lg" className="mt-6" onClick={retry}>
        Try again
      </Button>
      <StartAgain />
    </main>
  )
}
