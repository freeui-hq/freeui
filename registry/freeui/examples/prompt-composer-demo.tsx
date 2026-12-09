"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { PromptComposer, type ComposerValue } from "@/registry/freeui/blocks/prompt-composer"
import type { ModelOption } from "@/registry/freeui/ui/model-picker"

const MODELS: ModelOption[] = [
  { id: "kite-lite", name: "Kite Lite", description: "Quick answers to small questions", badge: "Fast" },
  { id: "kite", name: "Kite", description: "Balanced for everyday launch planning" },
  { id: "kite-max", name: "Kite Max", description: "Reasons step by step through big plans", badge: "New" },
]

type Exchange = { value: ComposerValue; reply: "answering" | "answered" | "stopped" }

const REPLY = { answering: "Answering…", answered: "Answered", stopped: "Stopped" }

export default function PromptComposerDemo() {
  const [last, setLast] = React.useState<Exchange | null>(null)
  const headingId = React.useId()
  const answering = last?.reply === "answering"

  // Stands in for a streamed answer. It runs for two seconds unless Stop ends it first.
  React.useEffect(() => {
    if (!answering) return
    const timer = window.setTimeout(() => setLast((current) => current && { ...current, reply: "answered" }), 2000)
    return () => window.clearTimeout(timer)
  }, [answering])

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-16 sm:py-24">
      <PromptComposer
        models={MODELS}
        defaultModel="kite"
        maxFiles={4}
        status={answering ? "streaming" : "idle"}
        onSubmit={(value) => setLast({ value, reply: "answering" })}
        onStop={() => setLast((current) => current && { ...current, reply: "stopped" })}
      />

      <section aria-labelledby={headingId} className="rounded-2xl border bg-muted/40 p-5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 id={headingId} className="font-medium">
            Sent
          </h2>
          <p role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {last ? (
              <>
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    answering ? "animate-pulse bg-primary motion-reduce:animate-none" : "bg-muted-foreground/50"
                  )}
                />
                {REPLY[last.reply]}
              </>
            ) : null}
          </p>
        </div>
        {last ? (
          <dl className="mt-4 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 gap-y-2.5">
            <dt className="text-muted-foreground">Text</dt>
            <dd className="break-words whitespace-pre-wrap">{last.value.text || "None"}</dd>
            <dt className="text-muted-foreground">Files</dt>
            <dd className="break-words">{last.value.files.map((file) => file.name).join(", ") || "None"}</dd>
            <dt className="text-muted-foreground">Model</dt>
            <dd>{MODELS.find((model) => model.id === last.value.model)?.name ?? last.value.model}</dd>
          </dl>
        ) : (
          <p className="mt-2 text-pretty text-muted-foreground">
            Nothing yet. Enter sends and Shift+Enter adds a line. Drop files on the box or paste an image to attach them.
          </p>
        )}
      </section>
    </div>
  )
}
