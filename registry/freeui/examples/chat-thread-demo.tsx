"use client"

import * as React from "react"

import { ChatThread, type ChatMessage } from "@/registry/freeui/blocks/chat-thread"

const EXCHANGES = [
  {
    question: { id: "q1", text: "Can we move the Spring release to Friday?" },
    answer: {
      id: "a1",
      text: `Yes. **Friday, March 19** is clear: nobody on the launch is out, and nothing else ships that day. Moving it changes three things:

1. Launch day and its 12 dependent tasks move one day later.
2. The changelog and the customer email go out Friday at 9:00.
3. The design review moves to Wednesday, so the screenshots are ready in time.`,
    },
  },
  {
    question: { id: "q2", text: "Good. Write a note for the team." },
    answer: {
      id: "a2",
      text: `Here is a note you can post in \`#spring-release\`:

**The Spring release moves to Friday, March 19.** What changes:

- Launch day and its 12 dependent tasks shift by one day.
- The changelog and the customer email go out Friday at 9:00.
- The design review moves to Wednesday at 14:00.

Nothing else moves. If your work depends on Thursday, reply here and Lena will help you replan it today.`,
    },
  },
]

type Frame = { messages: ChatMessage[]; thinking: boolean; wait: number }

// The whole script as frames, built once. Each exchange asks, thinks, then streams the answer in
// groups of one, two and three words, the way a model sends tokens.
const FRAMES: Frame[] = []
/** The frame where each answer's thinking starts, so Regenerate can play it again. */
const STARTS: Record<string, number> = {}
let history: ChatMessage[] = []
for (const { question, answer } of EXCHANGES) {
  const asked: ChatMessage[] = [
    ...history,
    { id: question.id, role: "user", content: question.text },
  ]
  STARTS[answer.id] = FRAMES.length
  FRAMES.push({ messages: asked, thinking: true, wait: 1400 })
  const words = answer.text.match(/\s*\S+/g) ?? []
  for (let i = 0, size = 1; i < words.length; i += size, size = (size % 3) + 1) {
    const content = words.slice(0, i + size).join("")
    FRAMES.push({
      messages: [...asked, { id: answer.id, role: "assistant", content, streaming: true }],
      thinking: false,
      wait: 60 + size * 30,
    })
  }
  history = [...asked, { id: answer.id, role: "assistant", content: answer.text }]
  FRAMES.push({ messages: history, thinking: false, wait: 2400 })
}
const LAST = FRAMES.length - 1

export default function ChatThreadDemo() {
  const [frame, setFrame] = React.useState(0)
  const [replayed, setReplayed] = React.useState(false)

  React.useEffect(() => {
    if (frame >= LAST) return
    // With reduced motion the first play shows the finished conversation. Replay and Regenerate
    // still stream, since the visitor asked for them.
    const whole = !replayed && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = window.setTimeout(
      () => setFrame(whole ? LAST : frame + 1),
      whole ? 0 : FRAMES[frame]!.wait
    )
    return () => window.clearTimeout(timer)
  }, [frame, replayed])

  function play(from: number) {
    setFrame(from)
    setReplayed(true)
  }

  const { messages, thinking } = FRAMES[frame]!

  return (
    <div className="px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        <div className="h-[520px] overflow-hidden rounded-3xl border bg-background shadow-xs">
          <ChatThread
            messages={messages}
            thinking={thinking}
            onRegenerate={(id) => play(STARTS[id] ?? 0)}
            userName="Lena Okafor"
            userImage="/images/people/lena-okafor.webp"
          />
        </div>
        <button
          type="button"
          onClick={() => play(0)}
          className="inline-flex h-8 items-center gap-1.5 self-end rounded-full border bg-background px-3 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className="size-3.5 text-muted-foreground"
          >
            <path
              d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Replay conversation
        </button>
      </div>
    </div>
  )
}
