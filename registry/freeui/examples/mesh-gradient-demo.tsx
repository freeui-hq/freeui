"use client"

import * as React from "react"

import { MeshGradient } from "@/registry/freeui/ui/mesh-gradient"

const PALETTES = [
  { name: "Theme", colors: undefined },
  {
    name: "Ember",
    colors: [
      "oklch(from var(--accent) l c calc(h + 110))",
      "oklch(from var(--primary) calc(l + 0.1) calc(c * 0.85) calc(h + 100))",
      "oklch(from var(--primary) calc(l + 0.22) calc(c * 0.7) calc(h + 145))",
      "oklch(from var(--primary) calc(l + 0.32) calc(c * 0.6) calc(h + 175))",
      "oklch(from var(--primary) calc(l + 0.04) calc(c * 0.8) calc(h + 75))",
    ],
  },
  {
    name: "Lagoon",
    colors: [
      "oklch(from var(--accent) l c calc(h - 90))",
      "oklch(from var(--primary) calc(l + 0.2) calc(c * 0.6) calc(h - 75))",
      "oklch(from var(--primary) calc(l + 0.28) calc(c * 0.6) calc(h - 120))",
      "oklch(from var(--primary) l calc(c * 0.8) calc(h - 30))",
      "oklch(from var(--primary) calc(l - 0.1) calc(c * 0.5) calc(h - 90))",
    ],
  },
]

const THEME_SWATCH = [
  "var(--primary)",
  "oklch(from var(--primary) calc(l + 0.06) c calc(h + 40))",
  "oklch(from var(--primary) calc(l + 0.16) calc(c * 0.8) calc(h - 45))",
]

export default function MeshGradientDemo() {
  const id = React.useId()
  const [chosen, setChosen] = React.useState("Theme")

  return (
    <MeshGradient
      colors={PALETTES.find((option) => option.name === chosen)?.colors}
      className="flex min-h-[26rem] w-full max-w-4xl flex-col justify-between gap-12 rounded-2xl border p-6 sm:p-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/95 via-background/75 via-55% to-transparent sm:bg-linear-to-tr sm:from-background/90 sm:via-background/50 sm:via-50%"
      />
      <fieldset className="relative flex gap-1 self-end rounded-full bg-background/80 p-1 backdrop-blur-md">
        <legend className="sr-only">Gradient colours</legend>
        {PALETTES.map((option) => {
          const swatch = option.colors?.slice(1, 4) ?? THEME_SWATCH
          return (
            <label
              key={option.name}
              className="flex cursor-pointer items-center gap-2 rounded-full px-2 py-1.5 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 sm:px-3"
            >
              <input
                type="radio"
                name={id}
                value={option.name}
                checked={option.name === chosen}
                onChange={() => setChosen(option.name)}
                className="sr-only"
              />
              <span
                aria-hidden
                className="size-3.5 rounded-full"
                style={{ backgroundImage: `linear-gradient(135deg, ${swatch.join(", ")})` }}
              />
              <span className="max-sm:sr-only">{option.name}</span>
            </label>
          )
        })}
      </fieldset>
      <div className="relative max-w-md">
        <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Every launch, on one calm page
        </h3>
        <p className="mt-3 text-pretty text-foreground/85">
          Kite gathers the plan, the owners and the dates in one place, so launch week feels like
          any other week.
        </p>
        <a
          href="#start"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Start planning
        </a>
      </div>
    </MeshGradient>
  )
}
