"use client"

import { AsyncButton } from "@/registry/freeui/ui/async-button"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function AsyncButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <AsyncButton onClick={() => wait(1400)} pendingLabel="Publishing…" successLabel="Published">
        Publish
      </AsyncButton>
      <AsyncButton
        onClick={() => wait(1000).then(() => Promise.reject(new Error("Network")))}
        pendingLabel="Saving…"
        errorLabel="Could not save"
        className="bg-foreground text-background hover:bg-foreground/90"
      >
        Save (fails)
      </AsyncButton>
    </div>
  )
}
