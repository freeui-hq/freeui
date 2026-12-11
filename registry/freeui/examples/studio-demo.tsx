"use client"

import * as React from "react"

import Lumio from "@/registry/freeui/templates/studio/lumio"
import Northpeak from "@/registry/freeui/templates/studio/northpeak"
import NotFound from "@/registry/freeui/templates/studio/not-found"
import Home from "@/registry/freeui/templates/studio/page"
import Tidewater from "@/registry/freeui/templates/studio/tidewater"

// The template's pages, shown in one frame. In an app, each is its own route.
const PAGES: Record<string, React.ComponentType> = {
  "/": Home,
  "/work/tidewater": Tidewater,
  "/work/lumio": Lumio,
  "/work/northpeak": Northpeak,
}

export default function StudioDemo() {
  const [place, setPlace] = React.useState({ path: "/", id: "" })
  const Page = PAGES[place.path] ?? NotFound

  // As in a browser, a page opens at its top, or at the section its address names.
  React.useLayoutEffect(() => {
    const target = place.id && document.getElementById(place.id)
    if (target) target.scrollIntoView({ behavior: "instant" })
    else window.scrollTo({ top: 0, behavior: "instant" })
  }, [place])

  return (
    <div
      // Links between the pages switch the page here, instead of leaving the preview.
      onClickCapture={(event) => {
        const href = (event.target as Element).closest("a")?.getAttribute("href")
        if (!href?.startsWith("/")) return
        event.preventDefault()
        const [path = "/", id = ""] = href.split("#")
        // A transition, as a router's navigation is, so the pages change with Page Transition.
        React.startTransition(() => setPlace({ path, id }))
      }}
    >
      <Page key={place.path} />
    </div>
  )
}
