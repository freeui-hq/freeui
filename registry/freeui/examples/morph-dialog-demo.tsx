"use client"

import * as React from "react"

import { AsyncButton } from "@/registry/freeui/ui/async-button"
import { MorphDialog } from "@/registry/freeui/ui/morph-dialog"

const button =
  "inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-medium shadow-xs outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:h-11"
const outline = `${button} border bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50`
const primary = `${button} bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90`

export default function MorphDialogDemo() {
  const [status, setStatus] = React.useState("Lena Okafor is waiting for you")
  const [approving, setApproving] = React.useState(false)
  const formId = React.useId()

  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="size-9 shrink-0 rounded-full bg-muted bg-cover bg-center"
          style={{ backgroundImage: 'url("/images/people/lena-okafor.webp")' }}
        />
        <div className="min-w-0 text-sm">
          <p className="font-medium">Launch email for Kite 3</p>
          <p role="status" className="text-muted-foreground">
            {status}
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-pretty">
        Kite 3 puts every launch on one timeline. Your checklist, your dates and your announcement are in the same
        place, so launch day is the quiet part.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <MorphDialog
          trigger={
            <button type="button" className={outline}>
              Return
            </button>
          }
          title="Return this draft"
          description="Lena gets your note and can send it again."
          footer={(close) => (
            <>
              <button type="button" onClick={close} className={outline}>
                Cancel
              </button>
              <button type="submit" form={formId} className={primary}>
                Return draft
              </button>
            </>
          )}
        >
          {(close) => (
            <form
              id={formId}
              onSubmit={(event) => {
                event.preventDefault()
                setStatus("Returned to Lena Okafor")
                close()
              }}
            >
              <label htmlFor={`${formId}-reason`} className="font-medium">
                What should change?
              </label>
              <textarea
                id={`${formId}-reason`}
                required
                rows={4}
                placeholder="The date in the second line is wrong."
                className="mt-2 block w-full resize-none rounded-lg border bg-background px-3 py-2 text-base shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:text-sm"
              />
            </form>
          )}
        </MorphDialog>
        <MorphDialog
          size="sm"
          locked={approving}
          trigger={
            <button type="button" className={primary}>
              Approve
            </button>
          }
          title="Approve this draft?"
          description="It goes to 2,431 people on Friday at 9:00."
          footer={(close) => (
            <>
              <button type="button" onClick={close} className={outline}>
                Cancel
              </button>
              <AsyncButton
                pendingLabel="Approving…"
                className="h-9 rounded-lg pointer-coarse:h-11"
                onClick={async () => {
                  setApproving(true)
                  // Stands in for your server.
                  await new Promise((resolve) => setTimeout(resolve, 1000))
                  setApproving(false)
                  setStatus("Approved, and out on Friday at 9:00")
                  close()
                }}
              >
                Approve
              </AsyncButton>
            </>
          )}
        />
      </div>
    </div>
  )
}
