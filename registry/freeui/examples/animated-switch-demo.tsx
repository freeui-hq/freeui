"use client"

import * as React from "react"

import { AnimatedSwitch } from "@/registry/freeui/ui/animated-switch"

export default function AnimatedSwitchDemo() {
  const [isPublic, setIsPublic] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  async function publish(next: boolean) {
    setIsPublic(next)
    setSaving(true)
    // Stands in for your server.
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setSaving(false)
  }

  return (
    <div className="w-full max-w-sm divide-y rounded-2xl border bg-card px-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 *:py-4">
      <AnimatedSwitch
        label="Public launch page"
        description={saving ? "Saving…" : isPublic ? "Anyone with the link can see it" : "Only your team can see it"}
        checked={isPublic}
        pending={saving}
        onCheckedChange={publish}
      />
      <AnimatedSwitch label="Morning summary" description="By email, on weekdays at 9:00" defaultChecked />
      <AnimatedSwitch label="Reminders on your phone" description="An hour before each task is due" />
    </div>
  )
}
