"use client"

import * as React from "react"

import Post from "@/registry/freeui/templates/blog/how-we-launch-kite"
import Index from "@/registry/freeui/templates/blog/page"

// The template's two pages, shown in one frame. In an app, each is its own route.
const PAGES = new Map<string, React.ReactNode>([
  ["/blog", <Index key="index" />],
  ["/blog/how-we-launch-kite", <Post key="post" />],
])

export default function BlogDemo() {
  const [path, setPath] = React.useState("/blog")

  return (
    <div
      // Links between the blog's pages switch the page here, instead of leaving the preview.
      onClickCapture={(event) => {
        const href = (event.target as Element).closest("a")?.getAttribute("href")
        if (!href || !PAGES.has(href)) return
        event.preventDefault()
        setPath(href)
        window.scrollTo(0, 0)
      }}
    >
      {PAGES.get(path)}
    </div>
  )
}
