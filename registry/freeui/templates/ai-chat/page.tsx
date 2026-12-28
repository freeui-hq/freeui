"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ChatThread, type ChatMessage } from "@/registry/freeui/blocks/chat-thread"
import { PromptComposer, type ComposerValue } from "@/registry/freeui/blocks/prompt-composer"
import type { ModelOption } from "@/registry/freeui/ui/model-picker"

const MODELS: ModelOption[] = [
  { id: "kite-lite", name: "Kite Lite", description: "Quick answers to small questions", badge: "Fast" },
  { id: "kite", name: "Kite", description: "Balanced for everyday launch planning" },
  { id: "kite-max", name: "Kite Max", description: "Reasons step by step through big plans", badge: "New" },
]

const USER = {
  name: "Amara Mensah",
  initials: "AM",
  plan: "Team plan",
  image: "/images/people/amara-mensah.webp",
}

const PLAN = `Here is a six-week plan, working back from launch day on **Tuesday, February 23**:

1. **Scope, weeks 1 and 2.** Lock the feature list, write the launch brief and give every task an owner.
2. **Beta, weeks 3 and 4.** Invite fifty customers, collect their feedback in one place and fix what blocks them.
3. **Get ready, week 5.** Write the launch page, the email and the changelog post, and brief support.
4. **Launch, week 6.** Publish at 9:00 on Tuesday, then watch sign-ins and reviews through the first day.

I can add these to the timeline as tasks, with owners, if you like.`

const OWNERS = `Here is a split that keeps everyone on work they already know:

- **Scope and the brief:** Mateo Ruiz, who wrote the spec.
- **Beta:** Hana Kim runs it with support, and the mobile team takes the fixes.
- **Launch page, email and changelog:** Lena Okafor, with Tomas Silva on screenshots.
- **Launch day:** you, with Jonas Tamm on call in case anything breaks.

Lena also has the pricing update the week before, so get her the final copy by **Friday, February 12**.`

const DATE = `**Tuesday, February 23** looks best, for three reasons:

- The beta ends on February 9, which leaves two weeks to fix what testers find.
- The pricing update ships a week earlier, so support never has two launches at once.
- Your launch emails get the most opens on Tuesday mornings.

Avoid Monday, February 15. It is Presidents' Day in the US, and fewer people read email.`

const CHECKLIST = `Here is the order for launch day, Tuesday, February 23:

1. **8:00.** Check that both apps are approved and set to release by hand.
2. **8:30.** Run through sign-in, sync and notifications on a real phone.
3. **9:00.** Release the apps, then publish the launch page and the changelog post.
4. **9:15.** Send the email, and post the download links in the community.
5. **All day.** Watch crash reports and reviews, and answer questions within the hour.

Jonas is on call until 18:00, and Hana has support covered.`

const ANNOUNCEMENT = `Here is a draft for the email and the changelog post:

**Kite is now on your phone.** The app for iOS and Android keeps your launches with you: check off tasks between meetings, move a date when plans change, and get a nudge when something you own is due.

- Your launches, checklists and timeline, in step with the web.
- Notifications for the work you own, and nothing else.
- Works offline, and catches up when you are back.

Download it today from the App Store or Google Play.`

const QUARTER = `Four launches are on the timeline for the first quarter:

1. **Pricing update:** Tuesday, February 16, owned by Lena Okafor.
2. **Mobile app:** Tuesday, February 23, owned by you.
3. **Kite 3.3:** Tuesday, March 9, owned by Mateo Ruiz.
4. **Spring event:** Thursday, March 25, owned by Nina Petrova.

The pricing update and the mobile app are a week apart and share Lena, so that is the week to watch.`

const FALLBACK = `I can help with launches: a plan with owners and dates, the right day to ship, a launch day checklist or the announcement.

Tell me what you are launching and roughly when, and I will start with a plan.`

/** Each answer, with what a prompt mentions to get it. The first match wins. */
const ANSWERS: [RegExp, string][] = [
  [/\bannounce|\bemail|\bpost\b|\bchangelog/i, ANNOUNCEMENT],
  [/\bwho\b|\bown/i, OWNERS],
  [/\bquarter/i, QUARTER],
  [/\bcheck/i, CHECKLIST],
  [/\bwhen\b|\bdates?\b|\bday\b|\bmove|\bdelay/i, DATE],
  [/\bplan|\blaunch/i, PLAN],
]

type Chat = { id: string; title: string; messages: ChatMessage[] }

const CHATS: Chat[] = [
  {
    id: "mobile-launch",
    title: "Mobile app launch plan",
    messages: [
      {
        id: "mobile-launch-1",
        role: "user",
        content: "Plan the launch of the mobile app. We want it out in late February.",
      },
      { id: "mobile-launch-2", role: "assistant", content: PLAN },
      { id: "mobile-launch-3", role: "user", content: "Who should own each part?" },
      { id: "mobile-launch-4", role: "assistant", content: OWNERS },
    ],
  },
  {
    id: "launch-day",
    title: "Launch day checklist",
    messages: [
      { id: "launch-day-1", role: "user", content: "What should we check on launch day?" },
      { id: "launch-day-2", role: "assistant", content: CHECKLIST },
    ],
  },
  {
    id: "announcement",
    title: "Announcement for the app",
    messages: [
      { id: "announcement-1", role: "user", content: "Write the announcement for the app" },
      { id: "announcement-2", role: "assistant", content: ANNOUNCEMENT },
    ],
  },
  {
    id: "quarter",
    title: "First quarter launches",
    messages: [
      { id: "quarter-1", role: "user", content: "What are we launching in the first quarter?" },
      { id: "quarter-2", role: "assistant", content: QUARTER },
    ],
  },
]

const ICONS = {
  menu: "M2.5 4.5h11M2.5 8h11M2.5 11.5h11",
  close: "m4 4 8 8M12 4l-8 8",
  compose:
    "M13.25 8.75v2.5a2 2 0 0 1-2 2h-6.5a2 2 0 0 1-2-2v-6.5a2 2 0 0 1 2-2h2.5M11.25 2.75a1.41 1.41 0 0 1 2 2L8.5 9.5l-2.75.75.75-2.75Z",
  plan: "M2.5 4.25l1 1 1.75-1.75M2.5 10.25l1 1 1.75-1.75M7.75 4.5h5.75M7.75 10.5h5.75",
  date: "M4.25 3h7.5a2 2 0 0 1 2 2v6.75a2 2 0 0 1-2 2h-7.5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM2.25 6.5h11.5M5.25 1.75v2.5M10.75 1.75v2.5",
  announce:
    "M2.25 6.75v2.5a1 1 0 0 0 1 1h1.5l5.5 3V2.75l-5.5 3h-1.5a1 1 0 0 0-1 1ZM12.75 6.25a2.5 2.5 0 0 1 0 3.5",
}

const SUGGESTIONS = [
  { prompt: "Plan the mobile app launch", icon: ICONS.plan },
  { prompt: "Pick a launch date", icon: ICONS.date },
  { prompt: "Write the announcement", icon: ICONS.announce },
]

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer)
        reject(signal.reason)
      },
      { once: true }
    )
  })
}

// Canned answers stand in for a model. Call yours here and yield each chunk of text as it arrives.
async function* answer(messages: ChatMessage[], signal: AbortSignal) {
  const prompt = messages.at(-1)?.content ?? ""
  const text = ANSWERS.find(([pattern]) => pattern.test(prompt))?.[1] ?? FALLBACK
  await sleep(1000, signal)
  for (const word of text.match(/\s*\S+/g) ?? []) {
    yield word
    await sleep(40, signal)
  }
}

/** The reply Kite is writing: the conversation it answers, and the text that has arrived. */
type Reply = { id: string; history: ChatMessage[]; content: string }

type State = {
  chats: Chat[]
  /** The chat on screen. A new chat joins the list with its first message. */
  open: string
  /** Always in the open chat. Opening another chat ends it. */
  reply: Reply | null
  /** Numbers new chats and messages. */
  count: number
}

type Action =
  | { type: "send"; text: string }
  | { type: "write"; id: string; text: string }
  | { type: "end"; id: string; stopped: boolean }
  | { type: "regenerate"; id: string }
  | { type: "open"; id: string }
  | { type: "new" }

/** Ends the reply where it is. Whatever arrived stays in the chat, marked stopped if cut off. */
function settle(state: State, stopped: boolean): State {
  const { reply } = state
  if (!reply) return state
  const message: ChatMessage = { id: reply.id, role: "assistant", content: reply.content, stopped }
  return {
    ...state,
    reply: null,
    chats: reply.content
      ? state.chats.map((chat) =>
          chat.id === state.open ? { ...chat, messages: [...chat.messages, message] } : chat
        )
      : state.chats,
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "send": {
      if (state.reply) return state
      const current = state.chats.find((chat) => chat.id === state.open)
      const messages = [
        ...(current?.messages ?? []),
        { id: `m${state.count}`, role: "user" as const, content: action.text },
      ]
      const chat = { id: state.open, title: current?.title ?? action.text, messages }
      return {
        ...state,
        // The chat written in moves to the top of the list.
        chats: [chat, ...state.chats.filter((other) => other.id !== chat.id)],
        reply: { id: `m${state.count + 1}`, history: messages, content: "" },
        count: state.count + 2,
      }
    }
    case "write": {
      const { reply } = state
      if (reply?.id !== action.id) return state
      return { ...state, reply: { ...reply, content: reply.content + action.text } }
    }
    case "end":
      return state.reply?.id === action.id ? settle(state, action.stopped) : state
    case "regenerate": {
      // The answer is asked for again, from the conversation up to it. Anything after it goes.
      const chat = state.chats.find((item) => item.id === state.open)
      const index = chat ? chat.messages.findIndex((message) => message.id === action.id) : -1
      if (!chat || index < 1) return state
      const history = chat.messages.slice(0, index)
      return {
        ...state,
        chats: state.chats.map((item) => (item === chat ? { ...chat, messages: history } : item)),
        reply: { id: `m${state.count}`, history, content: "" },
        count: state.count + 1,
      }
    }
    case "open":
      return action.id === state.open ? state : { ...settle(state, true), open: action.id }
    case "new":
      if (!state.chats.some((chat) => chat.id === state.open)) return state
      return { ...settle(state, true), open: `c${state.count}`, count: state.count + 1 }
  }
}

const START: State = { chats: CHATS, open: "mobile-launch", reply: null, count: 0 }

const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-4 shrink-0", className)}
    >
      <path d={d} />
    </svg>
  )
}

function Sidebar({
  chats,
  open,
  onOpen,
  onNew,
  onClose,
}: {
  chats: Chat[]
  open: string
  onOpen: (id: string) => void
  onNew: () => void
  /** Adds a close button, for the sheet on phones. */
  onClose?: () => void
}) {
  const headingId = React.useId()

  return (
    <div className="flex h-full flex-col bg-muted/40">
      <div className="flex h-14 shrink-0 items-center gap-2 px-4">
        <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-primary">
          <path d="M12 2 21 11 12 22 3 11 12 2Z" />
        </svg>
        <span className="font-semibold tracking-tight">Kite</span>
        {onClose ? (
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className={cn(iconButton, "-mr-2 ml-auto")}
          >
            <Icon d={ICONS.close} />
          </button>
        ) : null}
      </div>
      <div className="px-3">
        <button
          type="button"
          onClick={onNew}
          className="flex h-9 w-full items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Icon d={ICONS.compose} className="text-muted-foreground" />
          New chat
        </button>
      </div>
      <nav
        aria-labelledby={headingId}
        className="mt-6 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4"
      >
        <h2 id={headingId} className="px-2 pb-2 text-xs font-medium text-muted-foreground">
          Chats
        </h2>
        <ul className="flex flex-col gap-0.5">
          {chats.map((chat) => (
            <li key={chat.id}>
              <button
                type="button"
                aria-current={chat.id === open || undefined}
                onClick={() => onOpen(chat.id)}
                className={cn(
                  "block w-full truncate rounded-lg px-2 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  chat.id === open
                    ? "bg-accent font-medium text-accent-foreground"
                    : "hover:bg-muted"
                )}
              >
                {chat.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-3 border-t px-4 py-3">
        <span
          aria-hidden
          className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-muted-foreground"
        >
          {USER.initials}
          <span
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${USER.image}")` }}
          />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{USER.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{USER.plan}</span>
        </span>
      </div>
    </div>
  )
}

function Welcome({ onPick }: { onPick: (prompt: string, keyboard: boolean) => void }) {
  return (
    <div className="absolute inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-4 py-10 text-center transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none sm:px-6">
        <span
          aria-hidden
          className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="size-5">
            <path d="M8 1.5 13 6.5 8 14.5 3 6.5Z" />
          </svg>
        </span>
        <h2 className="mt-5 text-2xl font-medium tracking-[-0.035em] text-balance sm:text-3xl">
          What are we launching next?
        </h2>
        <p className="mt-2 text-pretty text-muted-foreground">
          Kite can plan the work, find the right day and draft the announcement.
        </p>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map(({ prompt, icon }) => (
            <li key={prompt}>
              <button
                type="button"
                // A click leaves focus where it was, such as in the composer.
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => onPick(prompt, event.currentTarget === document.activeElement)}
                className="inline-flex h-9 items-center gap-2 rounded-full border bg-background px-3.5 text-sm shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <Icon d={icon} className="text-muted-foreground" />
                {prompt}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/**
 * An AI chat app: past chats in a sidebar, the open chat's thread, and a composer under it. Kite
 * thinks, then streams its answer a word at a time. Stop, Regenerate and switching chats all work,
 * and on phones the sidebar opens as a sheet from the header.
 */
export default function ChatPage() {
  const [state, dispatch] = React.useReducer(reducer, START)
  const { reply } = state
  const chat = state.chats.find((item) => item.id === state.open)
  const history = chat?.messages ?? []
  const messages: ChatMessage[] = reply?.content
    ? [...history, { id: reply.id, role: "assistant", content: reply.content, streaming: true }]
    : history
  const sheetId = React.useId()
  const sheet = React.useRef<HTMLDialogElement>(null)
  const menuButton = React.useRef<HTMLButtonElement>(null)
  const composer = React.useRef<HTMLFormElement>(null)

  // Streams the reply. Stop, opening another chat, leaving the page and unmounting all abort the
  // stream, which clears its timer. The reply keeps what arrived, marked stopped if it was aborted.
  const replyId = reply?.id
  const request = reply?.history
  React.useEffect(() => {
    if (!replyId || !request) return
    const controller = new AbortController()
    const stream = async () => {
      for await (const text of answer(request, controller.signal)) {
        dispatch({ type: "write", id: replyId, text })
      }
    }
    stream()
      .catch((error) => {
        if (!controller.signal.aborted) console.error(error)
      })
      .finally(() => dispatch({ type: "end", id: replyId, stopped: controller.signal.aborted }))
    return () => controller.abort()
  }, [replyId, request])

  // Next.js hides a page with Activity, which keeps its DOM. Close the sheet then, or the page
  // shown next is inert under it.
  React.useLayoutEffect(() => {
    const dialog = sheet.current
    return () => dialog?.close()
  }, [])

  const focusComposer = () => composer.current?.querySelector("textarea")?.focus()

  function showSheet() {
    const dialog = sheet.current
    if (!dialog) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>("[aria-current]")?.focus()
  }

  const closeSheet = () => sheet.current?.close()

  function submit({ text, files }: ComposerValue) {
    const attached = files.map((file) => file.name).join(", ")
    const content = [text, attached && `Attached: ${attached}`].filter(Boolean).join("\n\n")
    dispatch({ type: "send", text: content })
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <div className="hidden w-64 shrink-0 border-r md:block">
        <Sidebar
          chats={state.chats}
          open={state.open}
          onOpen={(id) => dispatch({ type: "open", id })}
          onNew={() => {
            dispatch({ type: "new" })
            focusComposer()
          }}
        />
      </div>

      <dialog
        ref={sheet}
        id={sheetId}
        aria-label="Menu"
        onClose={() => menuButton.current?.focus()}
        onClick={(event) => event.target === event.currentTarget && closeSheet()}
        className={cn(
          "fixed inset-y-0 left-0 z-50 m-0 h-dvh max-h-none w-72 max-w-[calc(100%-3rem)] overflow-hidden border-0 border-r bg-background p-0 text-foreground shadow-xl backdrop:bg-black/40",
          "transition-[translate,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] not-open:-translate-x-full starting:open:-translate-x-full motion-reduce:transition-none"
        )}
      >
        <Sidebar
          chats={state.chats}
          open={state.open}
          onOpen={(id) => {
            closeSheet()
            dispatch({ type: "open", id })
          }}
          onNew={() => {
            closeSheet()
            dispatch({ type: "new" })
          }}
          onClose={closeSheet}
        />
      </dialog>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:px-6">
          <button
            ref={menuButton}
            type="button"
            aria-label="Menu"
            aria-haspopup="dialog"
            aria-controls={sheetId}
            onClick={showSheet}
            className={cn(iconButton, "md:hidden")}
          >
            <Icon d={ICONS.menu} />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-center text-sm font-medium md:text-left">
            {chat?.title ?? "New chat"}
          </h1>
          <button
            type="button"
            aria-label="New chat"
            onClick={() => dispatch({ type: "new" })}
            className={cn(iconButton, "md:hidden")}
          >
            <Icon d={ICONS.compose} />
          </button>
        </header>

        <div className="relative min-h-0 flex-1">
          {/* Each chat gets a fresh thread, scrolled to the end with nothing animating in. */}
          <ChatThread
            key={state.open}
            messages={messages}
            thinking={reply !== null && !reply.content}
            onRegenerate={(id) => dispatch({ type: "regenerate", id })}
          />
          {chat ? null : (
            <Welcome
              onPick={(prompt, keyboard) => {
                dispatch({ type: "send", text: prompt })
                // The suggestion leaves with the greeting. Keyboard focus moves on to the composer.
                if (keyboard) focusComposer()
              }}
            />
          )}
        </div>

        {/* The thread's scrollbar gutters, so the composer lines up with the messages. */}
        <div className="shrink-0 overflow-hidden [scrollbar-gutter:stable_both-edges]">
          <div className="mx-auto w-full max-w-3xl px-4 pt-1 sm:px-6">
            <PromptComposer
              ref={composer}
              models={MODELS}
              defaultModel="kite"
              status={reply ? "streaming" : "idle"}
              onSubmit={submit}
              onStop={() => reply && dispatch({ type: "end", id: reply.id, stopped: true })}
            />
            <p className="py-2.5 text-center text-xs text-muted-foreground">
              Kite can make mistakes. Check dates before you share them.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
