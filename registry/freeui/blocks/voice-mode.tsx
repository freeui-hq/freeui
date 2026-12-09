"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { VoiceOrb, type VoiceOrbState } from "@/registry/freeui/ui/voice-orb"

export type VoiceLine = { id: string; speaker: "user" | "assistant"; text: string }

export interface VoiceModeProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** What the assistant is doing. */
  state?: VoiceOrbState
  /** Loudness of the voice being heard or spoken, 0 to 1. Without it the orb moves gently on its own. */
  level?: number
  /** What has been said, oldest first. The last three lines show as captions. */
  lines?: VoiceLine[]
  /** Whether the microphone is muted. Leave it out and the block keeps track itself. */
  muted?: boolean
  onMutedChange?: (muted: boolean) => void
  onEnd?: () => void
  title?: string
}

type Status = VoiceOrbState | "muted"

const STATUS: Record<Status, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  muted: "Muted",
}

// By age, newest first: the line being said, then older ones fading back.
const AGE = ["text-foreground", "text-muted-foreground", "text-muted-foreground opacity-50"]

const EASE = [0.22, 1, 0.36, 1] as const
const NO_LINES: VoiceLine[] = []

const control =
  "group flex flex-col items-center gap-2 text-xs font-medium text-muted-foreground outline-none hover:text-foreground"
const circle =
  "grid size-14 place-items-center rounded-full transition-[background-color,color,box-shadow,scale] group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50 motion-safe:group-active:scale-95"

/** The newest assistant line that is done: a line came after it, or the assistant stopped speaking. */
function lastFinished(lines: VoiceLine[], state: VoiceOrbState) {
  for (let index = lines.length - 1; index >= 0; index--) {
    const line = lines[index]!
    if (line.speaker === "assistant" && (index < lines.length - 1 || state !== "speaking")) return line
  }
}

const sentence = (text: string) => (/[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`)

function MicIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden className="size-6">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
      {off ? <path d="m4 4 16 16" /> : null}
    </svg>
  )
}

function HangUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden className="size-7">
      <path d="M4.2 11.5Q12 4.9 19.8 11.5L22 12.7 21.2 15.7 17.6 15.3 17.3 13Q12 9.3 6.7 13L6.4 15.3 2.8 15.7 2 12.7Z" />
    </svg>
  )
}

// Memoised so a level that changes every frame does not re-measure the captions.
const Captions = React.memo(function Captions({ lines, reduce }: { lines: VoiceLine[]; reduce: boolean }) {
  const shown = lines.slice(-3)
  // Both branches start from the same state; reduced motion only drops the movement.
  const transition = reduce
    ? { duration: 0.2, y: { duration: 0 }, filter: { duration: 0 }, layout: { duration: 0 } }
    : { duration: 0.5, ease: EASE, layout: { duration: 0.45, ease: EASE } }

  return (
    <div className="mt-6 flex h-44 w-full max-w-xl flex-col justify-end gap-3 overflow-hidden pb-1 text-center text-lg leading-snug [mask-image:linear-gradient(to_bottom,transparent,black_3rem)] sm:text-xl">
      <AnimatePresence initial={false}>
        {shown.map((line, index) => (
          <motion.p
            key={line.id}
            layout="position"
            data-speaker={line.speaker}
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={transition}
          >
            <span className={cn("transition-[color,opacity] duration-500", AGE[shown.length - 1 - index])}>
              {line.speaker === "user" ? (
                <>
                  <span aria-hidden className="mr-2 align-[0.1em] text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    You
                  </span>
                  <span className="sr-only">You said: </span>
                </>
              ) : null}
              {line.text}
            </span>
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  )
})

/**
 * The screen of a voice assistant: the orb in the middle, what it is doing under it, the last
 * lines said as captions, and the call controls. Screen readers hear each change of state and
 * each finished reply, not every word.
 */
export function VoiceMode({
  state = "listening",
  level,
  lines = NO_LINES,
  muted,
  onMutedChange,
  onEnd,
  title = "Talk to Kite",
  className,
  ...props
}: VoiceModeProps) {
  const [ownMuted, setOwnMuted] = React.useState(false)
  const isMuted = muted ?? ownMuted
  const status: Status = isMuted ? "muted" : state
  const reduce = useReducedMotion() ?? false
  const headingId = React.useId()

  // Announce what changed: a reply that just finished, then the new status. What is already on
  // screen when the block mounts is not news.
  const finished = lastFinished(lines, state)
  const [announcement, setAnnouncement] = React.useState("")
  const seen = React.useRef<{ status: Status; line?: string } | null>(null)
  React.useEffect(() => {
    const before = seen.current
    seen.current = { status, line: finished?.id }
    if (!before) return
    const news: string[] = []
    if (finished && finished.id !== before.line) news.push(sentence(finished.text))
    if (status !== before.status) news.push(STATUS[status])
    if (news.length) setAnnouncement(news.join(" "))
  }, [status, finished])

  function toggleMuted() {
    if (muted === undefined) setOwnMuted(!isMuted)
    onMutedChange?.(!isMuted)
  }

  return (
    <section
      data-slot="voice-mode"
      data-state={status}
      aria-labelledby={headingId}
      className={cn(
        "relative isolate flex flex-col items-center overflow-hidden bg-background px-6 pt-6 pb-8 text-foreground",
        className
      )}
      {...props}
    >
      <h2 id={headingId} className="text-sm font-medium text-muted-foreground">
        {title}
      </h2>

      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="grid size-80 place-items-center">
          <VoiceOrb aria-hidden state={isMuted ? "idle" : state} level={level} size={192} />
        </div>
        <p className="relative h-6 w-48 text-center text-sm font-medium text-muted-foreground">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={status}
              className="block"
              initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(2px)" }}
              transition={reduce ? { duration: 0.15, y: { duration: 0 }, filter: { duration: 0 } } : { duration: 0.3, ease: EASE }}
            >
              {STATUS[status]}
            </motion.span>
          </AnimatePresence>
        </p>
      </div>

      <Captions lines={lines} reduce={reduce} />

      <div className="mt-8 flex items-start justify-center gap-12">
        <button type="button" aria-pressed={isMuted} onClick={toggleMuted} className={control}>
          <span
            className={cn(
              circle,
              "bg-muted text-foreground group-hover:bg-accent group-aria-pressed:bg-foreground group-aria-pressed:text-background"
            )}
          >
            <MicIcon off={isMuted} />
          </span>
          {isMuted ? "Muted" : "Mute"}
        </button>
        <button type="button" onClick={onEnd} className={control}>
          <span className={cn(circle, "bg-destructive text-white group-hover:bg-destructive/90")}>
            <HangUpIcon />
          </span>
          End
        </button>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
