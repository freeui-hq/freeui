"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { StreamingText } from "@/registry/freeui/ui/streaming-text"
import { TextShimmer } from "@/registry/freeui/ui/text-shimmer"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  /** Assistant text may use the light Markdown of Streaming Text. User text shows as typed. */
  content: string
  /** More of the reply is still arriving. */
  streaming?: boolean
  /** The reply was cut off before it finished, as by Stop. It keeps the look it had then. */
  stopped?: boolean
  /** Why the message failed. Shown under it, with Retry when onRetry is set. */
  error?: string
}

export interface ChatThreadProps<M extends ChatMessage = ChatMessage>
  extends Omit<React.ComponentProps<"div">, "children"> {
  messages: M[]
  /** The assistant is preparing a reply: a Thinking row follows the last message. */
  thinking?: boolean
  /** What goes under the words of a reply once it has ended, such as a chart. It slides open. */
  renderUnder?: (message: M) => React.ReactNode
  /** Adds Regenerate to finished replies. */
  onRegenerate?: (id: string) => void
  /** Adds Retry to messages with an error. */
  onRetry?: (id: string) => void
  assistantName?: string
  /** Names the user's messages for screen readers and gives the avatar its initials. */
  userName?: string
  /** Photo URL for an avatar beside the user's messages. Without one there is no avatar. */
  userImage?: string
}

const EASE = [0.22, 1, 0.36, 1] as const
/** Within this many pixels of the end, the reader counts as reading the latest. */
const NEAR = 48

/** How a message appears: not at all (it was there at mount), as a whole, or only its body. */
type Entrance = "none" | "message" | "body"
/** Following the end, scrolled away from it, or on the way back to it after Jump to latest. */
type Follow = "bottom" | "away" | "jumping"

// Both branches start from the same frame and differ only in timing: reduced motion fades only.
const hidden = { opacity: 0, y: 12 }
const shown = { opacity: 1, y: 0 }
const enter = (reduce: boolean) =>
  reduce ? { duration: 0.25, y: { duration: 0 } } : { duration: 0.5, ease: EASE }

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function RetryIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-4", className)}
    >
      <path d="M12.55 5.38A5.25 5.25 0 1 1 8 2.75" />
      <path d="M6.5 1 8.5 2.75 6.5 4.5" />
    </svg>
  )
}

/** The assistant's mark and name, shared by replies and the Thinking row so one can replace the other. */
function Speaker({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-medium">
      <span
        aria-hidden
        className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
      >
        <svg viewBox="0 0 16 16" fill="currentColor" className="size-3">
          <path d="M8 1.5 13 6.5 8 14.5 3 6.5Z" />
        </svg>
      </span>
      {name}
    </div>
  )
}

/** The message whose row took keyboard focus away with it, until the thread gives focus back. */
type LostFocus = React.RefObject<string | null>

/**
 * Retry and Regenerate restart a reply, which takes the focused button away with its row. The row
 * notes its message, so the thread can give focus back there instead of the page getting it.
 */
function useFocusFallback(lost: LostFocus, id: string) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const row = ref.current
    return () => {
      if (row?.contains(document.activeElement)) lost.current = id
    }
  }, [lost, id])
  return ref
}

/** Focuses a message without scrolling, or the thread itself when the message is not there. */
function focusMessage(thread: HTMLElement | null, id: string | undefined) {
  const message = id
    ? thread?.querySelector<HTMLElement>(`[data-message="${CSS.escape(id)}"]`)
    : null
  ;(message ?? thread)?.focus({ preventScroll: true })
}

function Failure({
  error,
  onRetry,
  lost,
  id,
  className,
}: {
  error: string
  onRetry?: () => void
  lost: LostFocus
  id: string
  className?: string
}) {
  const ref = useFocusFallback(lost, id)
  return (
    <div ref={ref} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 text-sm", className)}>
      <p className="flex min-w-0 items-start gap-1.5 text-destructive">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          aria-hidden
          className="mt-0.5 size-4 shrink-0"
        >
          <circle cx="8" cy="8" r="6.25" />
          <path d="M8 4.75v3.75M8 11v.25" />
        </svg>
        <span className="wrap-anywhere">{error}</span>
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border bg-background px-3 font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <RetryIcon className="size-3.5 text-muted-foreground" />
          Retry
        </button>
      ) : null}
    </div>
  )
}

// The actions row and the space kept for it while a reply streams, so the reply does not grow when
// it ends. Hidden until hover or keyboard focus, except on touch screens, which have no hover. A
// click on the text focuses the message too, but that alone does not keep the row shown.
const actionsRow = "-ml-2 flex h-8 items-center gap-0.5"

function Actions({
  content,
  onRegenerate,
  lost,
  id,
}: {
  content: string
  onRegenerate?: () => void
  lost: LostFocus
  id: string
}) {
  const ref = useFocusFallback(lost, id)
  return (
    <div
      ref={ref}
      className={cn(
        actionsRow,
        "opacity-0 transition-opacity duration-200 group-hover/message:opacity-100 group-focus-visible/message:opacity-100 group-has-focus-visible/message:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100"
      )}
    >
      <CopyButton value={content} />
      {onRegenerate ? (
        <button
          type="button"
          aria-label="Regenerate"
          onClick={onRegenerate}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <RetryIcon />
        </button>
      ) : null}
    </div>
  )
}

type MessageProps = {
  message: ChatMessage
  under: React.ReactNode
  entrance: Entrance
  reduce: boolean
  lost: LostFocus
  assistantName: string
  userName: string
  userImage?: string
  onRegenerate?: (id: string) => void
  onRetry?: (id: string) => void
}

function Message({
  message,
  under,
  entrance: entranceNow,
  reduce,
  lost,
  assistantName,
  userName,
  userImage,
  onRegenerate,
  onRetry,
}: MessageProps) {
  // Decided once, when the message first appears, so nothing on screen ever animates again.
  const [entrance] = React.useState(entranceNow)
  // What is under a reply from the start comes in with it.
  const [hadUnder] = React.useState(Boolean(under))
  const { id, error } = message
  const retry = onRetry ? () => onRetry(id) : undefined

  if (message.role === "user") {
    return (
      <motion.li
        tabIndex={-1}
        data-message={id}
        initial={entrance === "none" ? false : hidden}
        animate={shown}
        transition={enter(reduce)}
        className="flex justify-end gap-3 outline-none"
      >
        <div className="flex max-w-[85%] min-w-0 flex-col items-end gap-2">
          <p className="rounded-2xl rounded-tr-md bg-muted px-4 py-2.5 leading-relaxed whitespace-pre-wrap wrap-anywhere">
            <span className="sr-only">{userName}: </span>
            {message.content}
          </p>
          {error ? (
            <Failure error={error} onRetry={retry} lost={lost} id={id} className="justify-end" />
          ) : null}
        </div>
        {userImage ? (
          <span
            aria-hidden
            className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-muted-foreground"
          >
            {initials(userName)}
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${userImage}")` }}
            />
          </span>
        ) : null}
      </motion.li>
    )
  }

  return (
    <motion.li
      tabIndex={-1}
      data-message={id}
      initial={entrance === "message" ? hidden : false}
      animate={shown}
      transition={enter(reduce)}
      className="group/message flex flex-col gap-2 outline-none"
    >
      <Speaker name={assistantName} />
      <motion.div
        initial={entrance === "body" ? { opacity: 0, y: 6 } : false}
        animate={shown}
        transition={enter(reduce)}
        className="flex min-w-0 flex-col gap-2"
      >
        {message.content || message.streaming ? (
          <StreamingText
            text={message.content}
            streaming={message.streaming}
            stopped={message.stopped}
          />
        ) : null}
        {under ? (
          <motion.div
            initial={hadUnder ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            transition={
              reduce ? { duration: 0.25, height: { duration: 0 } } : { duration: 0.5, ease: EASE }
            }
          >
            {under}
          </motion.div>
        ) : null}
        {error ? (
          <Failure error={error} onRetry={retry} lost={lost} id={id} />
        ) : message.streaming ? (
          <div aria-hidden className={actionsRow} />
        ) : (
          <Actions
            content={message.content}
            onRegenerate={onRegenerate ? () => onRegenerate(id) : undefined}
            lost={lost}
            id={id}
          />
        )}
      </motion.div>
    </motion.li>
  )
}

/**
 * Keeps the newest content in view while the reader is at the end. Scrolling up lets go, and
 * content that arrives meanwhile sets `behind`. `jump` scrolls back down and follows again.
 */
function useFollow() {
  const scroller = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLOListElement>(null)
  const follow = React.useRef<Follow>("bottom")
  const [behind, setBehind] = React.useState(false)

  React.useLayoutEffect(() => {
    const view = scroller.current
    const list = content.current
    if (!view || !list) return
    let top = view.scrollTop
    let height = view.scrollHeight
    const left = () => view.scrollHeight - view.clientHeight - view.scrollTop

    const onScroll = () => {
      const up = view.scrollTop < top - 1
      top = view.scrollTop
      const gap = left()
      // Moving up lets go, unless the content shrank under a reader who was at the end.
      if (up && gap > 1) follow.current = "away"
      else if (gap <= 1 || (gap <= NEAR && follow.current === "away")) follow.current = "bottom"
      if (gap <= NEAR) setBehind(false)
    }

    // New messages, streamed text and a resized thread all change a size, so one observer sees them.
    const observer = new ResizeObserver(() => {
      const grew = view.scrollHeight > height
      height = view.scrollHeight
      if (follow.current === "away") {
        if (grew) setBehind(true)
        return
      }
      // On the way back down, a new target keeps the scroll smooth instead of cutting it short.
      const smooth = follow.current === "jumping" && !reducedMotion()
      view.scrollTo({ top: view.scrollHeight, behavior: smooth ? "smooth" : "instant" })
    })
    observer.observe(view)
    observer.observe(list)
    view.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      observer.disconnect()
      view.removeEventListener("scroll", onScroll)
    }
  }, [])

  function jump() {
    const view = scroller.current
    if (!view) return
    follow.current = "jumping"
    view.scrollTo({ top: view.scrollHeight, behavior: reducedMotion() ? "instant" : "smooth" })
  }

  return { scroller, content, behind, jump }
}

/**
 * What screen readers hear: that the assistant is thinking, that a reply finished, and errors.
 * Never the tokens. Each line gets a new key, so the same words twice are read out twice.
 */
function useAnnouncement(messages: ChatMessage[], thinking: boolean, name: string) {
  const [line, setLine] = React.useState({ key: 0, text: "" })
  const last = React.useRef<{ thinking: boolean; states: Map<string, string> } | null>(null)

  React.useEffect(() => {
    const states = new Map(
      messages.map((m) => [m.id, m.error ? `error:${m.error}` : m.streaming ? "streaming" : "done"])
    )
    const before = last.current
    last.current = { thinking, states }
    if (!before) return
    let text = thinking && !before.thinking ? `${name} is thinking` : ""
    for (const message of messages) {
      if (states.get(message.id) === before.states.get(message.id)) continue
      if (message.error) text = message.error
      else if (message.role === "assistant" && !message.streaming) text = `${name} replied`
    }
    if (text) setLine((current) => ({ key: current.key + 1, text }))
  }, [messages, thinking, name])

  return line
}

/**
 * The conversation view of an AI chat app. It fills its parent and scrolls on its own, follows a
 * streaming reply while the reader is at the end, and offers Jump to latest once they scroll up.
 */
export function ChatThread<M extends ChatMessage = ChatMessage>({
  messages,
  thinking = false,
  renderUnder,
  onRegenerate,
  onRetry,
  assistantName = "Kite",
  userName = "You",
  userImage,
  className,
  ...props
}: ChatThreadProps<M>) {
  const reduce = useReducedMotion() ?? false
  const { scroller, content, behind, jump } = useFollow()
  const announcement = useAnnouncement(messages, thinking, assistantName)
  const lost = React.useRef<string | null>(null)
  const rendered = React.useRef(messages)

  // A row that took focus with it gives it back to its message, or to the nearest message before
  // it when the message itself was taken out, so the next Tab carries on from the reader's place.
  React.useLayoutEffect(() => {
    const before = rendered.current
    rendered.current = messages
    const id = lost.current
    if (id === null) return
    lost.current = null
    const kept = new Set(messages.map((message) => message.id))
    const upToIt = before.slice(0, before.findIndex((message) => message.id === id) + 1)
    focusMessage(scroller.current, upToIt.findLast((message) => kept.has(message.id))?.id)
  }, [messages, scroller])

  // Messages on screen at mount never animate. A reply that arrives in the same update that ends
  // thinking takes the Thinking row's place: the shared mark and name stay put, the body fades in.
  // So the thread keeps the last update it showed, and whether thinking was on in the one before.
  const [last, setLast] = React.useState({ messages, thinking, first: true, wasThinking: thinking })
  if (messages !== last.messages || thinking !== last.thinking) {
    setLast({ messages, thinking, first: false, wasThinking: last.thinking })
  }
  const { first, wasThinking } = last

  return (
    <div
      data-slot="chat-thread"
      className={cn("relative flex h-full min-h-0 flex-col rounded-[inherit]", className)}
      {...props}
    >
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={`Conversation with ${assistantName}`}
        className="min-h-0 flex-1 overflow-y-auto rounded-[inherit] outline-none [scrollbar-gutter:stable_both-edges] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring/50 focus-visible:outline-solid"
      >
        <ol
          ref={content}
          role="list"
          className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6"
        >
          {messages.map((message) => (
            <Message
              key={message.id}
              message={message}
              under={
                message.role === "assistant" && !message.streaming ? renderUnder?.(message) : null
              }
              entrance={
                first ? "none" : message.role === "assistant" && wasThinking ? "body" : "message"
              }
              reduce={reduce}
              lost={lost}
              assistantName={assistantName}
              userName={userName}
              userImage={userImage}
              onRegenerate={onRegenerate}
              onRetry={onRetry}
            />
          ))}
          {thinking ? (
            <motion.li
              initial={first ? false : hidden}
              animate={shown}
              transition={enter(reduce)}
              className="flex flex-col gap-2"
            >
              <Speaker name={assistantName} />
              <TextShimmer as="p" className="leading-relaxed">
                Thinking
              </TextShimmer>
            </motion.li>
          ) : null}
        </ol>
      </div>

      <AnimatePresence>
        {behind ? (
          <motion.button
            type="button"
            // A click leaves focus where it was, such as in the composer below the thread.
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              // A key press moves focus to the newest message, since the button leaves at the end.
              if (event.currentTarget === document.activeElement) {
                focusMessage(scroller.current, messages.at(-1)?.id)
              }
              jump()
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={
              reduce ? { duration: 0.15, y: { duration: 0 } } : { duration: 0.3, ease: EASE }
            }
            className="absolute bottom-4 left-1/2 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full border bg-background px-3.5 text-sm font-medium shadow-lg shadow-black/10 transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-4 text-muted-foreground"
            >
              <path d="M8 3v10M4 9l4 4 4-4" />
            </svg>
            Jump to latest
          </motion.button>
        ) : null}
      </AnimatePresence>

      <p aria-live="polite" className="sr-only">
        <span key={announcement.key}>{announcement.text}</span>
      </p>
    </div>
  )
}
