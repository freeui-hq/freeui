"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"

/** One set: its widest photo, and the others as the pointer moves across it. */
export function SetCard({
  href,
  title,
  mood,
  count,
  photos,
  eager,
}: {
  href: string
  title: string
  mood: string
  count: number
  /** The cover first. The rest download when a mouse first enters the card. */
  photos: string[]
  eager?: boolean
}) {
  const [shown, setShown] = React.useState(0)
  const [entered, setEntered] = React.useState(false)

  return (
    <Link
      href={href}
      className="group flex flex-col gap-4 rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <div
        className="relative isolate aspect-3/2 overflow-hidden rounded-2xl bg-muted"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return
          const box = event.currentTarget.getBoundingClientRect()
          const part = (event.clientX - box.left) / box.width
          setEntered(true)
          setShown(Math.min(photos.length - 1, Math.max(0, Math.floor(part * photos.length))))
        }}
        onPointerLeave={() => setShown(0)}
      >
        {photos.slice(0, entered ? undefined : 1).map((src, index) => (
          // eslint-disable-next-line @next/next/no-img-element -- a static export has no image optimiser
          <img
            key={src}
            src={src}
            alt=""
            loading={eager || index ? undefined : "lazy"}
            className={cn("absolute inset-0 size-full object-cover", index !== shown && "invisible")}
          />
        ))}
        <span aria-hidden className="absolute inset-x-4 bottom-4 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 pointer-coarse:hidden">
          {photos.map((src, index) => (
            <span key={src} className={cn("h-0.5 flex-1 rounded-full", index === shown ? "bg-white" : "bg-white/40")} />
          ))}
        </span>
      </div>
      <span className="flex items-baseline justify-between gap-4">
        <span>
          <span className="font-medium">{title}</span> <span className="text-muted-foreground">{mood}</span>
        </span>
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{count} photos</span>
      </span>
    </Link>
  )
}
