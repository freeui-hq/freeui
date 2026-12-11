"use client"

import { DATA } from "@/lib/display-script"
import { anchor } from "@/lib/paths"

const BUTTON =
  "h-9 rounded-lg border px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"

/**
 * The last resort on a page that failed: opens the app afresh, without the last thing that was
 * changed in this browser, or without any. It leans on as little of the app as it can, since that
 * may be what does not work.
 */
export function StartAgain() {
  function undoLast() {
    try {
      const kept = JSON.parse(localStorage.getItem(DATA) ?? "") as { changes: { name: string }[] }
      // Days that have gone by would only go by again.
      const last = kept.changes.findLastIndex(({ name }) => name !== "passTime")
      localStorage.setItem(DATA, JSON.stringify({ ...kept, changes: kept.changes.slice(0, Math.max(0, last)) }))
    } catch {}
    location.reload()
  }

  function startAgain() {
    if (!confirm("This undoes every change you have made in this browser.")) return
    try {
      localStorage.removeItem(DATA)
    } catch {}
    location.assign(anchor("/"))
  }

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      <p className="max-w-md text-sm text-pretty text-muted-foreground">
        If it keeps happening, what you have changed in this browser may be why.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={undoLast} className={BUTTON}>
          Undo the last change
        </button>
        <button type="button" onClick={startAgain} className={BUTTON}>
          Start again with the sample
        </button>
      </div>
    </div>
  )
}
