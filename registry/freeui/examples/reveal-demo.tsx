"use client"

import * as React from "react"

import { Reveal, RevealGroup, revealPresets, type RevealPreset } from "@/registry/freeui/ui/reveal"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

const presets = Object.keys(revealPresets) as RevealPreset[]

const steps = [
  { title: "Brief", detail: "Goals and owners agreed" },
  { title: "Review", detail: "Copy and assets signed off" },
  { title: "Rehearse", detail: "Dry run on Wednesday" },
  { title: "Launch", detail: "Thursday at 10:00" },
]

export default function RevealDemo() {
  const [preset, setPreset] = React.useState<RevealPreset>("rise")
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 overflow-x-auto rounded-full">
          <SegmentedControl
            aria-label="Preset"
            size="sm"
            value={preset}
            onValueChange={(value) => setPreset(value as RevealPreset)}
            options={presets.map((value) => ({ value, label: value }))}
          />
        </div>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-3.5"
          >
            <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Replay
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        <code className="font-mono text-foreground">preset=&quot;{preset}&quot;</code> {revealPresets[preset].description}
      </p>

      <div key={`${preset}-${run}`} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-5">
          <Reveal preset={preset} className="sm:col-span-3">
            <div className="flex h-full flex-col justify-between gap-8 rounded-2xl border bg-card p-6 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
              <p className="text-sm text-muted-foreground">Kite for launch teams</p>
              <div>
                <p className="text-2xl font-semibold tracking-tight text-balance">Launch day, planned to the minute.</p>
                <p className="mt-2 text-sm text-muted-foreground">Every task, owner and deadline on one timeline.</p>
              </div>
            </div>
          </Reveal>
          <Reveal preset={preset} delay={0.08} className="sm:col-span-2">
            <div className="relative h-full min-h-44 overflow-hidden rounded-2xl border shadow-sm">
              <div className="absolute inset-0 bg-linear-to-br from-primary/40 via-accent to-muted" />
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: 'url("/images/covers/kite-sky.webp")' }}
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium shadow-xs backdrop-blur">
                Spring release
              </span>
            </div>
          </Reveal>
        </div>

        <RevealGroup preset={preset} delay={0.16} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal key={step.title}>
              <div className="h-full rounded-2xl border bg-card p-4 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
                <p className="font-mono text-xs text-muted-foreground">0{index + 1}</p>
                <p className="mt-3 font-medium">{step.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>
              </div>
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </div>
  )
}
