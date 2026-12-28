"use client"

import { TextDiff } from "@/registry/freeui/ui/text-diff"

const BEFORE = `We are really excited to announce that Kite is now on your phone. You can use it to check off tasks between meetings, move a date when plans change and see who owns what.

The app works offline, so you can keep going on the train. It comes to iPhone and Android on Tuesday and is free for all teams.`

const AFTER = `Kite is now on your phone. Check off tasks between meetings, move a date when plans change and see who owns what.

The app works offline, so you can keep going on a plane. It comes to iPhone and Android on Tuesday, February 23, and is free on every plan.`

export default function TextDiffDemo() {
  return (
    <section className="w-full max-w-xl rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 sm:p-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold tracking-tight">Launch announcement</h3>
        <p className="text-sm text-muted-foreground">Rewritten by Kite</p>
      </header>
      <TextDiff before={BEFORE} after={AFTER} onResolve={() => {}} className="mt-3" />
    </section>
  )
}
