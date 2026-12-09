"use client"

import * as React from "react"

/** Inside a preview iframe: tell the parent page how tall the content is. */
export function FrameHeight({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el || window.parent === window) return
    const send = () =>
      window.parent.postMessage(
        { type: "freeui:height", height: el.getBoundingClientRect().height, path: window.location.pathname },
        window.location.origin
      )
    const observer = new ResizeObserver(send)
    observer.observe(el)
    send()
    return () => observer.disconnect()
  }, [])

  return <div ref={ref}>{children}</div>
}
