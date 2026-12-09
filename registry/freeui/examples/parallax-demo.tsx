"use client"

import * as React from "react"

import { Parallax } from "@/registry/freeui/ui/parallax"

// Three layers behind the headline. A farther layer has smaller photos and lags more behind the scroll.
const LAYERS = [
  {
    speed: 0.6,
    photos: [
      {
        src: "/images/covers/mountain-ridge.webp",
        className: "top-[6%] left-[40%] w-20 sm:top-[7%] sm:left-[30%] sm:w-28",
      },
      {
        src: "/images/covers/paper-mountains.webp",
        className: "right-[40%] bottom-[9%] w-20 sm:right-[29%] sm:bottom-[6%] sm:w-28",
      },
    ],
  },
  {
    speed: 0.35,
    photos: [
      {
        src: "/images/covers/sailcloth.webp",
        className: "top-[4%] right-[5%] w-24 sm:top-[6%] sm:w-36",
      },
      {
        src: "/images/covers/shoreline.webp",
        className: "bottom-[5%] left-[5%] w-24 sm:bottom-[8%] sm:w-36",
      },
    ],
  },
  {
    speed: 0.15,
    photos: [
      {
        src: "/images/covers/kite-sky.webp",
        className: "top-[7%] left-[4%] w-28 sm:top-[9%] sm:w-44",
      },
      {
        src: "/images/covers/kite-fabric.webp",
        className: "right-[4%] bottom-[8%] w-28 sm:bottom-[4%] sm:w-44",
      },
    ],
  },
]

const steps = [
  { title: "Brief", detail: "Goals and owners agreed" },
  { title: "Rehearse", detail: "Dry run on Wednesday" },
  { title: "Launch", detail: "Thursday at 10:00" },
]

export default function ParallaxDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Kite launch page"
      className="bg-background focus-visible:ring-ring/50 relative h-[28rem] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <section className="relative h-full overflow-hidden">
        {LAYERS.map((layer) => (
          <Parallax
            key={layer.speed}
            container={frame}
            speed={layer.speed}
            aria-hidden
            className="pointer-events-none absolute inset-0"
          >
            {layer.photos.map((photo) => (
              <div
                key={photo.src}
                className={`from-primary/30 via-accent to-muted absolute aspect-[4/3] overflow-hidden rounded-xl border bg-linear-to-br shadow-lg ${photo.className}`}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url("${photo.src}")` }}
                />
              </div>
            ))}
          </Parallax>
        ))}
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="text-muted-foreground text-sm font-medium">Kite for launch teams</p>
          <h3 className="mt-3 max-w-sm text-2xl font-semibold tracking-tight text-balance sm:text-4xl">
            Launch day, planned to the minute.
          </h3>
          <p className="text-muted-foreground mt-3 max-w-xs text-sm text-pretty">
            Every task, owner and deadline on one timeline.
          </p>
          <p className="bg-background text-muted-foreground mt-5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-3"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
            Scroll inside the frame
          </p>
        </div>
      </section>

      <section className="border-t px-6 py-10 sm:px-10">
        <p className="text-muted-foreground text-sm font-medium">How it works</p>
        <h4 className="mt-2 text-xl font-semibold tracking-tight">
          One timeline for the whole team
        </h4>
        <p className="text-muted-foreground mt-2 max-w-md text-sm text-pretty">
          Tasks, owners and dates sit on one shared plan. Move the launch day and every task after
          it moves too.
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="bg-card text-card-foreground rounded-xl border p-4">
              <p className="text-muted-foreground font-mono text-xs">0{index + 1}</p>
              <p className="mt-2 font-medium">{step.title}</p>
              <p className="text-muted-foreground mt-0.5 text-xs">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
