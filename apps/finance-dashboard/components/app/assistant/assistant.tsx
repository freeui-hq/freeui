"use client"

import * as React from "react"
import { SquarePen } from "lucide-react"

import { FirstAccount } from "@/components/app/first-account"
import { PageHeader } from "@/components/app/page-header"
import { toast } from "@/components/app/toast"
import { PromptComposer } from "@/components/prompt-composer"
import { Button } from "@/components/ui/button"
import { answer } from "@/lib/assistant/answer"
import { ask, isBusy, newChat, stop, useChat } from "@/lib/assistant/chat"
import { APP_NAME } from "@/lib/config"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { Conversation } from "./conversation"
import { Starters } from "./starters"

/** A conversation about the money in the app. What it says is worked out in lib/assistant. */
export function Assistant() {
  const chat = useChat()
  const state = useAppState()
  const busy = isBusy(chat)
  const started = chat.messages.length > 0
  const nothingYet = !started && !state.accounts.length
  const suggestions = busy ? [] : (chat.messages.at(-1)?.answer?.next ?? [])

  // Ready to type into, but not on a touch screen, where that would bring up the keyboard.
  const composer = React.useRef<HTMLFormElement>(null)
  function focusComposer() {
    if (matchMedia("(hover: hover)").matches) composer.current?.querySelector("textarea")?.focus()
  }
  React.useEffect(focusComposer, [])

  function put(question: string) {
    void ask(question, (asked) => answer(asked, state))
    // A question that was chosen leaves the page, so focus goes on to where the next one is typed.
    focusComposer()
  }

  function startOver() {
    const undo = newChat()
    focusComposer()
    toast("Started a new chat", { action: { label: "Undo", onClick: undo } })
  }

  return (
    // As tall as what is left of the window between the bars, with the page's own padding. The
    // conversation scrolls inside it. Until there is one, it is as tall as what it holds.
    <div
      className={cn(
        "mx-auto -mb-6 flex w-full max-w-180 flex-col [--left:calc(100dvh-5rem-1px-var(--tab-bar))] lg:-mb-8 lg:[--left:calc(100dvh-5.5rem-1px)]",
        started ? "h-(--left) min-h-112" : "min-h-(--left)"
      )}
    >
      {started || nothingYet ? (
        <PageHeader
          title={`Ask ${APP_NAME}`}
          actions={
            started ? (
              <Button variant="outline" size="lg" onClick={startOver}>
                <SquarePen data-icon="inline-start" /> New chat
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="mt-auto mb-5 px-4">
          <h1 className="sr-only">Ask {APP_NAME}</h1>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What would you like to know?</h2>
          <p className="mt-1.5 text-muted-foreground">Ask about your money in your own words.</p>
        </div>
      )}

      {started ? (
        <div className="-mx-4 mt-2 min-h-0 flex-1 overflow-hidden sm:-mx-6">
          <Conversation {...chat} />
        </div>
      ) : nothingYet ? (
        <FirstAccount
          title="Nothing to ask about yet"
          description="Once there is an account, ask what you have spent, what is due, or whether you can afford something."
          className="my-4 flex-1"
        />
      ) : null}

      {started ? (
        <ul
          aria-label="Ask next"
          className="-mx-4 flex min-h-12 shrink-0 gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {suggestions.map((question) => (
            <li key={question} className="shrink-0">
              <button
                type="button"
                onClick={() => put(question)}
                className="inline-flex h-8 items-center rounded-full border bg-card px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <PromptComposer
        // What someone has typed and not sent goes with them.
        key={chat.person}
        ref={composer}
        placeholder="Ask a question"
        status={busy ? "streaming" : "idle"}
        onSubmit={({ text }) => put(text)}
        onStop={stop}
        // It reads no files, so the paperclip is hidden, and a file dropped on it is turned away.
        accept="none"
        className="shrink-0 bg-card [&_[aria-label='Attach_files']]:hidden"
      />
      {started || nothingYet ? null : <Starters onAsk={put} className="mt-3 mb-auto" />}
      <p className="shrink-0 py-2.5 text-center text-xs text-muted-foreground">
        Worked out here in your browser. Nothing is sent.
      </p>
    </div>
  )
}
