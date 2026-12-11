"use client"

import * as React from "react"

import { ChatThread } from "@/components/chat-thread"
import type { Chat } from "@/lib/assistant/chat"
import { APP_NAME } from "@/lib/config"
import { useStore } from "@/lib/store"

import { AnswerFigure } from "./answer-figure"

/** What has been asked and answered, with a table or a chart under the answers that have one. */
export function Conversation({ messages, thinking }: Chat) {
  const { name, image } = useStore("profile")
  const thread = React.useRef<HTMLDivElement>(null)
  useStartInView(thread)

  return (
    <div
      ref={thread}
      // The figures in an answer are its bold words, so those are what Hide amounts blurs.
      className="h-full [mask-image:linear-gradient(transparent,black_1.25rem,black_calc(100%-1rem),transparent)] in-data-private:[&_strong]:blur-[0.4em] in-data-private:[&_strong]:select-none"
    >
      <ChatThread
        messages={messages}
        thinking={thinking}
        renderUnder={({ answer, stopped }) =>
          !stopped && (answer?.figure || answer?.link) ? <AnswerFigure answer={answer} /> : null
        }
        assistantName={APP_NAME}
        userName={name}
        userImage={image}
      />
    </div>
  )
}

/**
 * Chat Thread keeps to the end of a conversation as it grows. When an answer is taller than the
 * thread that takes its first words out of sight, so this goes back up to where it starts.
 */
function useStartInView(thread: React.RefObject<HTMLElement | null>) {
  React.useLayoutEffect(() => {
    const list = thread.current?.querySelector("ol")
    const view = list?.parentElement
    if (!list || !view) return
    // Runs after Chat Thread's own observer, which was made first, and before anything is painted.
    const observer = new ResizeObserver(() => {
      const top = list.lastElementChild?.getBoundingClientRect().top ?? Infinity
      const hidden = view.getBoundingClientRect().top + 24 - top
      if (hidden > 0) view.scrollTop -= hidden
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [thread])
}
