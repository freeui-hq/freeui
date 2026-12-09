"use client"

import * as React from "react"

import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { VoiceOrb, type VoiceOrbState } from "@/registry/freeui/ui/voice-orb"

const STATES: { value: VoiceOrbState; label: string }[] = [
  { value: "idle", label: "Idle" },
  { value: "listening", label: "Listening" },
  { value: "thinking", label: "Thinking" },
  { value: "speaking", label: "Speaking" },
]

export default function VoiceOrbDemo() {
  const [state, setState] = React.useState<VoiceOrbState>("listening")
  const [level, setLevel] = React.useState(0)
  const active = state === "listening" || state === "speaking"

  // Stands in for a microphone or the reply audio: syllables rise and fall, with a pause between phrases.
  React.useEffect(() => {
    if (!active) return
    const syllablesPerSecond = state === "speaking" ? 4 : 3
    let seconds = 0
    const timer = window.setInterval(() => {
      seconds += 0.08
      const phrase = Math.min(1, Math.max(0, Math.sin(seconds * 1.2) + 0.6))
      const syllable = 0.5 + 0.5 * Math.sin(seconds * syllablesPerSecond * 2 * Math.PI)
      setLevel(Math.min(1, phrase * (0.35 + 0.55 * syllable) * (0.85 + Math.random() * 0.3)))
    }, 80)
    return () => window.clearInterval(timer)
  }, [active, state])

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="grid size-72 place-items-center">
        <VoiceOrb state={state} level={active ? level : 0} />
      </div>
      <SegmentedControl
        aria-label="Assistant state"
        size="sm"
        value={state}
        onValueChange={(value) => setState(value as VoiceOrbState)}
        options={STATES}
      />
    </div>
  )
}
