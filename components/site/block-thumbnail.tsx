"use client"

import * as React from "react"

const FRAME_WIDTH = 1280
const FRAME_HEIGHT = 800

/** A live block rendered at desktop width and scaled down to fit its card. */
export function BlockThumbnail({ name, title }: { name: string; title: string }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0.4)

  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(entry.contentRect.width / FRAME_WIDTH)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ height: FRAME_HEIGHT * scale }}>
      <iframe
        src={`/view/${name}`}
        title={`${title} thumbnail`}
        loading="lazy"
        tabIndex={-1}
        aria-hidden
        scrolling="no"
        className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-background"
        style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT, transform: `scale(${scale})` }}
      />
    </div>
  )
}
