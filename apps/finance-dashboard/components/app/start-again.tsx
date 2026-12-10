"use client"

import { DATA } from "@/lib/display-script"
import { anchor } from "@/lib/paths"

/**
 * The last resort on a page that failed: opens the app afresh, without what this browser has kept.
 * It leans on as little of the app as it can, since that may be what does not work.
 */
export function StartAgain() {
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
      <button
        type="button"
        onClick={startAgain}
        className="h-9 rounded-lg border px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Start again with the sample
      </button>
    </div>
  )
}
