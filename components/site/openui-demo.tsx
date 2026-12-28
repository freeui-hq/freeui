"use client"

import * as React from "react"

import { openuiAnswers } from "@/lib/openui-answers"
import { cn } from "@/lib/utils"
import { OpenUIAnswer } from "@/registry/freeui/openui/openui"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

/** About the pace of a quick model. */
const CHARACTERS = 6
const TICK_MS = 30

/** Plays an answer a model could have written, character by character, beside what it draws. */
export function OpenUIDemo() {
  const [id, setId] = React.useState<string>(openuiAnswers[0].id)
  const [run, setRun] = React.useState(0)
  const [length, setLength] = React.useState(0)
  const [sent, setSent] = React.useState<string>()
  const text = openuiAnswers.find((answer) => answer.id === id)!.text
  const streaming = length < text.length

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setLength((at) => {
        if (at >= text.length) window.clearInterval(timer)
        return Math.min(at + CHARACTERS, text.length)
      })
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [text, run])

  function play(next: string) {
    setId(next)
    setLength(0)
    setSent(undefined)
    setRun((at) => at + 1)
  }

  return (
    <div data-openui-demo className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="max-w-full overflow-x-auto">
          <SegmentedControl
            aria-label="Question"
            size="sm"
            value={id}
            onValueChange={play}
            options={openuiAnswers.map((answer) => ({ value: answer.id, label: answer.ask }))}
          />
        </div>
        <button
          type="button"
          onClick={() => play(id)}
          className="rounded-full border px-3 py-1.5 text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Play again
        </button>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div data-streaming={streaming} className="min-h-[40rem] min-w-0 rounded-2xl border p-4 sm:p-6">
          <OpenUIAnswer
            key={run}
            response={text.slice(0, length)}
            streaming={streaming}
            // Every answer here is a right one, so the tests take an error as a bug.
            onError={(errors) => errors.forEach((error) => console.error(error.code, error.message))}
            onAction={(event) => setSent(event.humanFriendlyMessage)}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-24">
          <p role="status" className={cn("text-sm", !sent && "text-muted-foreground")}>
            {sent ? `Your app gets: ${sent}` : "Press something in the answer to see what your app gets."}
          </p>
          <pre
            tabIndex={0}
            aria-label="What the model wrote"
            className="max-h-[28rem] overflow-y-auto rounded-2xl border bg-muted/50 p-4 font-mono text-xs leading-5 [overflow-wrap:anywhere] whitespace-pre-wrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {text.slice(0, length)}
          </pre>
        </div>
      </div>
    </div>
  )
}
