"use client"

import * as React from "react"

/**
 * Gives the page a title that only the browser knows, such as the name of an account that was added
 * in it. The first title in the head counts, so it keeps itself before the one Next.js writes.
 */
export function useTitle(title: string | undefined) {
  React.useEffect(() => {
    if (!title) return
    const element = Object.assign(document.createElement("title"), { textContent: title })
    const lead = () => {
      if (document.head.querySelector("title") !== element) document.head.prepend(element)
    }
    lead()
    const observer = new MutationObserver(lead)
    observer.observe(document.head, { childList: true })
    return () => {
      observer.disconnect()
      element.remove()
    }
  }, [title])
}
