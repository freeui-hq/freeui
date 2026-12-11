"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Download, Upload } from "lucide-react"

import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { HoldButton } from "@/components/ui/hold-button"
import { newChat } from "@/lib/assistant/chat"
import { APP_NAME, LOCALE } from "@/lib/config"
import { readCopy } from "@/lib/finance/copy"
import type { State } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"
import { exportState, reset, restore, startWithNothing, useAppState, type Undo } from "@/lib/store"

import { Setting } from "./setting"

const list = new Intl.ListFormat(LOCALE, { type: "conjunction" })

/** What there is in the app or in a copy of it: "4 accounts, 508 transactions, 9 budgets, and 4 goals". */
function contents({ accounts, transactions, recurring, limits, goals }: State) {
  const parts = [
    { count: accounts.length, one: "account" },
    { count: transactions.length, one: "transaction" },
    { count: recurring.length, one: "monthly payment" },
    { count: Object.keys(limits).length, one: "budget" },
    { count: goals.length, one: "goal" },
  ].filter(({ count }) => count > 0)
  return list.format(parts.map(({ count, one }) => `${count} ${one}${count === 1 ? "" : "s"}`)) || "no accounts yet"
}

/** Puts something else in the place of everything, and with it goes what was said about that. */
function replace(all: () => Undo): Undo {
  const undo = all()
  const undoChat = newChat()
  return () => {
    undo()
    undoChat()
  }
}

/** Taking what the app holds away, bringing it back, and beginning again, with nothing or with the sample. */
export function DataSection() {
  const state = useAppState()

  function download() {
    const url = URL.createObjectURL(new Blob([exportState()], { type: "application/json" }))
    const name = `${APP_NAME.toLowerCase()}-${state.today}.json`
    Object.assign(document.createElement("a"), { href: url, download: name }).click()
    // Not before the browser has begun to read it.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast("Your data is downloaded", { type: "success", description: name })
  }

  function putBack() {
    const undo = replace(reset)
    toast("The sample data is back", {
      description: "What you changed is gone.",
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <>
      <Setting label="Download everything" description={`One file of everything: ${contents(state)}.`}>
        <Button variant="outline" size="lg" onClick={download}>
          <Download data-icon="inline-start" /> Download
        </Button>
      </Setting>
      <CopySetting />
      <NothingSetting />
      <Setting label="Put the sample data back" description="Undoes every change you have made here.">
        <HoldButton
          variant="destructive"
          onConfirm={putBack}
          againLabel="Press again to put it back"
          confirmedLabel="It is back"
          className="h-9 rounded-lg px-3"
        >
          Hold to put it back
        </HoldButton>
      </Setting>
    </>
  )
}

/** Reads a file that was downloaded here, and says what is in it before any of it is used. */
function CopySetting() {
  const [file, setFile] = React.useState<{ name: string } & ReturnType<typeof readCopy>>()
  const input = React.useRef<HTMLInputElement>(null)
  const choose = React.useRef<HTMLButtonElement>(null)
  const copy = file?.copy

  async function read(chosen: File | undefined) {
    if (chosen) setFile({ name: chosen.name, ...readCopy(await chosen.text()) })
  }

  /** The buttons under it go away, so focus goes back to the one above. */
  function close() {
    setFile(undefined)
    choose.current?.focus()
  }

  return (
    <Setting
      label="Bring a copy back"
      description="A file you downloaded here, in place of everything the app has now."
    >
      <Button ref={choose} variant="outline" size="lg" onClick={() => input.current?.click()}>
        <Upload data-icon="inline-start" /> Choose a file
      </Button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="A copy of your data"
        hidden
        onChange={(event) => {
          void read(event.target.files?.[0])
          // Choosing the same file again should read it again.
          event.target.value = ""
        }}
      />
      {/* There before it has anything to say, so that it is heard as well as seen. */}
      <div aria-live="polite" className="basis-full empty:sr-only">
        {copy ? (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl border p-3.5">
            <p className="min-w-0 flex-1 basis-56 text-sm text-pretty">
              <span className="font-medium">A copy from {formatDate(copy.today, "full")}</span>
              <span className="block text-muted-foreground">With {contents(copy)}.</span>
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" size="lg" onClick={close}>
                Cancel
              </Button>
              <Button
                size="lg"
                onClick={() => {
                  const undo = replace(() => restore(copy))
                  close()
                  toast("Your copy is back", { type: "success", action: { label: "Undo", onClick: undo } })
                }}
              >
                Use this copy
              </Button>
            </div>
          </div>
        ) : file ? (
          <p className="text-sm text-pretty text-destructive">
            <span className="font-medium">{file.name}</span>: {file.problem}
          </p>
        ) : null}
      </div>
    </Setting>
  )
}

/** Clears what is there, and then leads to where one's own begins. */
function NothingSetting() {
  const router = useRouter()

  function clear() {
    const undo = replace(startWithNothing)
    toast("Everything is cleared", {
      description: "Your profile and settings are as they were.",
      action: { label: "Undo", onClick: undo },
    })
    // Not before the button is let go, or the key that holds it would press whatever came next. A
    // screen reader holds nothing, and presses it with a click.
    const listening = new AbortController()
    for (const release of ["pointerup", "pointercancel", "keyup", "click"]) {
      window.addEventListener(
        release,
        () => {
          listening.abort()
          router.push("/")
        },
        { signal: listening.signal }
      )
    }
  }

  return (
    <Setting
      label="Start with nothing"
      description="Clears every account and all that is in them, for you to add your own. Your profile and settings stay."
    >
      <HoldButton
        variant="destructive"
        onConfirm={clear}
        againLabel="Press again to clear it all"
        confirmedLabel="Cleared"
        className="h-9 rounded-lg px-3"
      >
        Hold to clear it all
      </HoldButton>
    </Setting>
  )
}
