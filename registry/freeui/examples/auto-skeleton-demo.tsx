"use client"

import * as React from "react"

import { AutoSkeleton } from "@/registry/freeui/ui/auto-skeleton"

/** The card itself. It knows nothing of loading. */
function LaunchCard() {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
      <div
        role="img"
        aria-label="A kite in a clear sky"
        className="aspect-[16/9] rounded-lg bg-muted bg-cover bg-center"
        style={{ backgroundImage: "url(/images/covers/kite-sky.webp)" }}
      />
      <div>
        <h3 className="font-semibold tracking-tight">Spring release</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Twelve tasks left before Thursday, and everyone knows which one is theirs.
        </p>
      </div>
      <div className="flex items-center gap-2.5 text-sm">
        <span
          aria-hidden
          data-bone=""
          className="size-8 rounded-full bg-muted bg-cover"
          style={{ backgroundImage: "url(/images/people/amara-mensah.webp)" }}
        />
        <span className="font-medium">Amara Mensah</span>
        <button
          type="button"
          className="ms-auto h-8 rounded-lg bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-3 font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Open
        </button>
      </div>
    </article>
  )
}

export default function AutoSkeletonDemo() {
  const [loading, setLoading] = React.useState(true)
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-5">
      <div className="grid w-full gap-4 sm:grid-cols-2">
        <AutoSkeleton loading={loading} label="Loading the launch">
          <LaunchCard />
        </AutoSkeleton>
        <LaunchCard />
      </div>
      <button
        type="button"
        onClick={() => setLoading(!loading)}
        className="h-9 rounded-lg border bg-background px-3.5 text-sm font-medium shadow-xs outline-none transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {loading ? "Load the first one" : "Load it again"}
      </button>
    </div>
  )
}
