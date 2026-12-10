"use client"

import { Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { HoldButton } from "@/components/ui/hold-button"
import { toast } from "@/components/ui/toast-stack"
import { APP_NAME, TODAY } from "@/lib/config"
import { exportState, reset, useAppState } from "@/lib/store"

import { Setting } from "./setting"

/** Taking what the app holds away with you, and putting the sample back. */
export function DataSection() {
  const { transactions, goals, limits } = useAppState()

  function download() {
    const url = URL.createObjectURL(new Blob([exportState()], { type: "application/json" }))
    const name = `${APP_NAME.toLowerCase()}-${TODAY}.json`
    Object.assign(document.createElement("a"), { href: url, download: name }).click()
    // Not before the browser has begun to read it.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast("Your data is downloaded", { type: "success", description: name })
  }

  function putBack() {
    const undo = reset()
    toast("The sample data is back", {
      description: "What you changed is gone.",
      action: { label: "Undo", onClick: undo },
      // Long enough to think again.
      duration: 10000,
    })
  }

  return (
    <>
      <Setting
        label="Download everything"
        description={`${transactions.length} transactions, ${Object.keys(limits).length} budgets, ${goals.length} goals and your settings, in one JSON file.`}
      >
        <Button variant="outline" size="lg" onClick={download}>
          <Download data-icon="inline-start" /> Download
        </Button>
      </Setting>
      <Setting label="Put the sample data back" description="Undoes every change you have made here.">
        <HoldButton
          variant="destructive"
          onConfirm={putBack}
          confirmedLabel="It is back"
          // The colour that fills it is a light one in the dark, where white words on it cannot be read.
          className="h-9 rounded-lg px-3 dark:[&>.bg-destructive]:text-background"
        >
          Hold to start again
        </HoldButton>
      </Setting>
    </>
  )
}
