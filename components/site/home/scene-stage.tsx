"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export type StageScene = { id: string; title: string; photos: number; alt: string; day: string; night: string; swatch: string }

/** A photo at full size, with the sets beside it to switch between. */
export function SceneStage({ scenes }: { scenes: StageScene[] }) {
  const [active, setActive] = React.useState(scenes[0]!.id)
  const [time, setTime] = React.useState("day")
  /** Photos asked for so far: the rest wait until someone picks them. */
  const [seen, setSeen] = React.useState([scenes[0]!.id])

  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-muted max-lg:flex max-lg:flex-col lg:aspect-2/1">
      <div className="relative max-lg:aspect-4/3 lg:absolute lg:inset-0">
        {scenes.filter(({ id }) => seen.includes(id)).flatMap(({ id, alt, day, night }) =>
          [day, night].map((src, i) => {
            const shown = id === active && (time === "night") === (i === 1)
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt={shown ? alt : ""} loading="lazy" className={cn("absolute inset-0 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none", !shown && "opacity-0")} />
            )
          })
        )}
      </div>
      <div className="flex flex-col gap-3 bg-popover p-3 text-popover-foreground lg:absolute lg:right-6 lg:bottom-6 lg:w-80 lg:rounded-2xl lg:shadow-2xl lg:ring-1 lg:ring-black/10">
        <SegmentedControl aria-label="Time of day" size="sm" value={time} onValueChange={setTime} options={[{ value: "day", label: "Day" }, { value: "night", label: "Night" }]} className="self-start" />
        <ul className="flex flex-col">
          {scenes.map(({ id, title, photos, swatch }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={id === active}
                onClick={() => {
                  setActive(id)
                  setSeen((ids) => (ids.includes(id) ? ids : [...ids, id]))
                }}
                className="flex w-full items-center gap-3 rounded-xl p-2 text-left text-sm transition-colors outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={swatch} alt="" loading="lazy" className="size-9 rounded-lg object-cover" />
                <span className="font-medium">{title}</span>
                <span className="ml-auto text-muted-foreground tabular-nums">{photos} photos</span>
              </button>
            </li>
          ))}
        </ul>
        <Link href={`/scenes/${active}`} className="inline-flex h-10 items-center justify-center rounded-xl bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50">
          Get this set
        </Link>
      </div>
    </div>
  )
}
