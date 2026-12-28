"use client"

import * as React from "react"

import { HorizontalScroll } from "@/registry/freeui/ui/horizontal-scroll"

const stories = [
  {
    team: "Northwind",
    result: "Shipped a new app in five weeks",
    photo: "/images/covers/kite-sky.webp",
  },
  {
    team: "Halden Studio",
    result: "Cut launch-day support tickets by half",
    photo: "/images/covers/sailcloth.webp",
  },
  {
    team: "Pine & Co",
    result: "Moved three launches to one plan",
    photo: "/images/covers/mountain-ridge.webp",
  },
  {
    team: "Tidewater",
    result: "Rehearsed every launch on staging",
    photo: "/images/covers/shoreline.webp",
  },
  {
    team: "Fieldnote",
    result: "Every task with an owner by Friday",
    photo: "/images/covers/notebook.webp",
  },
  {
    team: "Brightloom",
    result: "Launched in four time zones at once",
    photo: "/images/covers/kite-fabric.webp",
  },
]

export default function HorizontalScrollDemo() {
  const frame = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label="Teams that launch with Kite"
      className="bg-background focus-visible:ring-ring/50 relative h-[26rem] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border outline-none focus-visible:ring-[3px]"
    >
      <div className="px-6 pt-8 pb-4">
        <p className="text-muted-foreground text-sm font-medium">Customers</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-balance">
          Teams that launch with Kite
        </h3>
        <p className="text-muted-foreground mt-1 text-sm">Scroll down inside the frame.</p>
      </div>
      <HorizontalScroll container={frame} minWidth={420} aria-label="Customer stories">
        {stories.map((story) => (
          <figure
            key={story.team}
            className="bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 text-card-foreground w-56 overflow-hidden rounded-2xl border"
          >
            <div className="bg-muted relative aspect-[4/3]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url("${story.photo}")` }}
              />
            </div>
            <figcaption className="p-4">
              <p className="font-medium">{story.team}</p>
              <p className="text-muted-foreground mt-1 text-sm text-pretty">{story.result}</p>
            </figcaption>
          </figure>
        ))}
      </HorizontalScroll>
      <p className="text-muted-foreground px-6 pt-6 pb-10 text-sm">
        Read every story on the customers page.
      </p>
    </div>
  )
}
