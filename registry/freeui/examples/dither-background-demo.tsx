"use client"

import * as React from "react"

import { DitherBackground } from "@/registry/freeui/ui/dither-background"

const PATTERNS = [
  { value: "waves", label: "Waves" },
  { value: "noise", label: "Noise" },
] as const
const PIXEL_SIZES = [2, 3, 5]

const option =
  "flex cursor-pointer items-center rounded-full px-3 py-1.5 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
const group = "flex gap-1 rounded-full bg-background/80 p-1 backdrop-blur-md"

export default function DitherBackgroundDemo() {
  const id = React.useId()
  const [pattern, setPattern] = React.useState<(typeof PATTERNS)[number]["value"]>("waves")
  const [pixelSize, setPixelSize] = React.useState(3)

  return (
    <DitherBackground
      pattern={pattern}
      pixelSize={pixelSize}
      className="flex min-h-[26rem] w-full max-w-4xl flex-col justify-between gap-12 rounded-2xl border p-6 sm:p-10"
    >
      <div className="relative flex flex-wrap justify-end gap-2">
        <fieldset className={group}>
          <legend className="sr-only">Pattern</legend>
          {PATTERNS.map(({ value, label }) => (
            <label key={value} className={option}>
              <input
                type="radio"
                name={`${id}-pattern`}
                value={value}
                checked={value === pattern}
                onChange={() => setPattern(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </fieldset>
        <fieldset className={group}>
          <legend className="sr-only">Pixel size</legend>
          {PIXEL_SIZES.map((value) => (
            <label key={value} className={option}>
              <input
                type="radio"
                name={`${id}-pixel-size`}
                value={value}
                checked={value === pixelSize}
                onChange={() => setPixelSize(value)}
                className="sr-only"
              />
              {value} px
            </label>
          ))}
        </fieldset>
      </div>
      <div className="relative max-w-md">
        <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Launch week, mapped out
        </h3>
        <p className="mt-3 text-pretty text-foreground/85">
          Kite puts every owner, date and checklist on one plan, so the whole team knows what ships
          and when.
        </p>
        <a
          href="#start"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-5 text-sm font-medium text-primary-foreground  transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Plan a launch
        </a>
      </div>
    </DitherBackground>
  )
}
