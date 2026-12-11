"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { isMonth } from "@/lib/finance/dates"

/*
 * What a page is showing, such as its month, kept in its address after the "?", so that a reload,
 * Back and a link all come to the same. Put <FromAddress> around what the page draws, and in it:
 *
 *   const [asked, ask] = useAddress()
 *   const month = asked.get("month") // "2026-11", at /bills?month=2026-11
 *   ask({ month: "2026-10" })
 *
 * Anyone can type an address, so check what it asks for before you show it.
 */

export type Asked = Pick<URLSearchParams, "get">
/** Changes what the address asks for. What is null or empty is taken out, and what is not named stays. */
type Ask = (changes: Record<string, string | null | undefined>) => void

const Address = React.createContext<readonly [Asked, Ask]>([new URLSearchParams(), () => {}])

export const useAddress = () => React.useContext(Address)

/** The month an address asks for, when it is one from the first to the last there is something to show for. */
export function monthAsked(asked: Asked, first: string, last: string) {
  const month = asked.get("month")
  return month && isMonth(month) && month >= first && month <= last ? month : null
}

/** Hides what it is in when the address asks for something, as the page arrives. */
const hide = `if(location.search)document.currentScript.parentElement.style.visibility="hidden"`

export function FromAddress({ children }: { children: React.ReactNode }) {
  // A static page is drawn before anyone asks for it, as it is when its address asks for nothing.
  // Someone whose address does ask for something waits for that, rather than see the other first.
  const unasked = (
    <div>
      <script dangerouslySetInnerHTML={{ __html: hide }} />
      {children}
    </div>
  )
  return (
    <React.Suspense fallback={unasked}>
      <ReadAddress>{children}</ReadAddress>
    </React.Suspense>
  )
}

/** Safari stops a page that changes its address 100 times in ten seconds, as a key held down could. */
const PAUSE = 300

function ReadAddress({ children }: { children: React.ReactNode }) {
  const params = useSearchParams()
  // What was asked for shows at once, whenever the address gets to say so.
  const [draft, setDraft] = React.useState<URLSearchParams | null>(null)
  const next = React.useRef<URLSearchParams | null>(null)
  const pause = React.useRef<number>(undefined)

  function ask(changes: Parameters<Ask>[0]) {
    next.current ??= new URLSearchParams(window.location.search)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.current.set(name, value)
      else next.current.delete(name)
    }
    setDraft(new URLSearchParams(next.current))
    if (!pause.current) change()
  }

  function change() {
    pause.current = undefined
    if (!next.current) return
    const query = next.current.toString()
    next.current = null
    pause.current = window.setTimeout(change, PAUSE)
    // The router takes a new address in a transition. The draft goes in the same one, so that the
    // old address never shows in between.
    React.startTransition(() => {
      setDraft(null)
      window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname)
    })
  }

  // A change still to come when people leave would land in the next page's address.
  React.useLayoutEffect(
    () => () => {
      window.clearTimeout(pause.current)
      pause.current = undefined
      next.current = null
      setDraft(null)
    },
    []
  )

  return <Address value={[draft ?? params, ask]}>{children}</Address>
}
