"use client"

import * as React from "react"

import { VoiceMode, type VoiceLine } from "@/registry/freeui/blocks/voice-mode"
import type { VoiceOrbState } from "@/registry/freeui/ui/voice-orb"

// A scripted session. In an app, state and level come from your speech pipeline and lines from its transcripts.
type Step = { say: VoiceLine } | { wait: "listening" | "thinking"; ms: number }

const SCRIPT: Step[] = [
  { wait: "listening", ms: 1200 },
  { say: { id: "plan", speaker: "user", text: "Help me plan the Kite launch for the week of March 9." } },
  { wait: "thinking", ms: 1400 },
  {
    say: {
      id: "outline",
      speaker: "assistant",
      text: "Sure. I'd open the beta on Monday, brief the press on Wednesday and go public on Thursday morning.",
    },
  },
  { wait: "listening", ms: 1800 },
  { say: { id: "press", speaker: "user", text: "Can we brief the press on Tuesday instead?" } },
  { wait: "thinking", ms: 1400 },
  {
    say: {
      id: "moved",
      speaker: "assistant",
      text: "Done. The brief goes out Tuesday at nine, and I've asked Lena to get the newsletter ready.",
    },
  },
  { wait: "listening", ms: 1800 },
  { say: { id: "support", speaker: "user", text: "Who's covering support on launch day?" } },
  { wait: "thinking", ms: 1600 },
  {
    say: {
      id: "rota",
      speaker: "assistant",
      text: "Mateo and Hana. I added a support rota for Thursday and Friday to the launch doc.",
    },
  },
]

/** A place in the script: the step, how many of its words are out, and an optional wait that replaces the step's own. */
type Cursor = { step: number; words: number; hold?: number }

// The page opens after the first exchange and holds there for a while, so its first screen is the same on every load.
const OPENING: Cursor = { step: 4, words: 0, hold: 8000 }
const START: Cursor = { step: 0, words: 0 }
const WORD_MS = 260

const wordsOf = (text: string) => text.split(" ")

function linesAt({ step, words }: Cursor) {
  const lines: VoiceLine[] = []
  SCRIPT.forEach((item, index) => {
    if (!("say" in item)) return
    if (index < step) lines.push(item.say)
    else if (index === step && words > 0) lines.push({ ...item.say, text: wordsOf(item.say.text).slice(0, words).join(" ") })
  })
  return lines
}

function stateAt({ step }: Cursor): VoiceOrbState {
  const item = SCRIPT[step]
  if (!item) return "listening"
  if ("wait" in item) return item.wait
  return item.say.speaker === "user" ? "listening" : "speaking"
}

/** Stands in for a microphone or the reply audio: syllables rise and fall, with pauses between phrases. */
function voiceLevel(seconds: number) {
  const phrase = Math.min(1, Math.max(0, Math.sin(seconds * 1.3) + 0.7))
  const syllable = 0.5 + 0.5 * Math.sin(seconds * 3.5 * 2 * Math.PI)
  return Math.min(1, phrase * (0.35 + 0.55 * syllable) * (0.85 + Math.random() * 0.3))
}

export default function VoiceModeDemo() {
  const [cursor, setCursor] = React.useState<Cursor>(OPENING)
  const [muted, setMuted] = React.useState(false)
  const [ended, setEnded] = React.useState(false)
  const [level, setLevel] = React.useState(0)
  const panel = React.useRef<HTMLElement>(null)
  const restarted = React.useRef(false)

  const lines = React.useMemo(() => linesAt(cursor), [cursor])
  const item = SCRIPT[cursor.step]
  const talking = item !== undefined && "say" in item && cursor.words < wordsOf(item.say.text).length
  const paused = ended || muted

  React.useEffect(() => {
    if (paused || !item) return
    const next = talking ? { step: cursor.step, words: cursor.words + 1 } : { step: cursor.step + 1, words: 0 }
    const wait = cursor.hold ?? ("wait" in item ? item.ms : talking ? WORD_MS : 700)
    const timer = window.setTimeout(() => setCursor(next), wait)
    return () => window.clearTimeout(timer)
  }, [cursor, item, talking, paused])

  React.useEffect(() => {
    if (paused) return
    let seconds = 0
    const timer = window.setInterval(() => {
      seconds += 0.08
      setLevel(talking ? voiceLevel(seconds) : Math.random() * 0.06)
    }, 80)
    return () => window.clearInterval(timer)
  }, [talking, paused])

  // After a restart the old Restart button is gone, so bring focus back to the new session.
  React.useEffect(() => {
    if (!ended && restarted.current) panel.current?.focus()
  }, [ended])

  function toggleMuted(next: boolean) {
    setMuted(next)
    // Someone is here, so the opening hold has done its job: carry on at the usual pace.
    setCursor(({ step, words }) => ({ step, words }))
  }

  function restart() {
    restarted.current = true
    setCursor(START)
    setMuted(false)
    setEnded(false)
  }

  if (ended) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
        <div role="status">
          <h2 className="text-xl font-semibold tracking-tight">Call ended</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">Kite is no longer listening.</p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={restart}
          className="inline-flex h-10 items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-5 text-sm font-medium text-primary-foreground  transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Restart
        </button>
      </div>
    )
  }

  return (
    <VoiceMode
      ref={panel}
      tabIndex={-1}
      state={stateAt(cursor)}
      level={level}
      lines={lines}
      muted={muted}
      onMutedChange={toggleMuted}
      onEnd={() => setEnded(true)}
      className="min-h-dvh outline-none"
    />
  )
}
