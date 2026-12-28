"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Stepper } from "@/registry/freeui/ui/stepper"

type Project = { name: string; audience: string; channels: string[]; facts: string; voice: string }

const STEPS = [
  { id: "name", label: "Name", question: "What are you launching?" },
  { id: "audience", label: "Audience", question: "Who is it for?" },
  { id: "channels", label: "Channels", question: "Where will people hear about it?" },
  { id: "facts", label: "Facts", question: "What has to be right?" },
  { id: "voice", label: "Voice", question: "How should it sound?" },
  { id: "review", label: "Review", question: "Is this your project?" },
]

const AUDIENCES = ["Teams that launch often", "Founders on their first launch", "People on the waitlist"]
const CHANNELS = ["Blog", "Email", "X"]
const VOICES = ["Plain", "Warm", "Bold"]

const START: Project = {
  name: "Shared timelines",
  audience: AUDIENCES[0]!,
  channels: ["Blog", "Email"],
  facts: "It is in every plan, at no extra cost. It opens on December 15.",
  voice: VOICES[0]!,
}

const ring = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const field = cn("w-full rounded-lg border bg-background px-3 py-2 text-base shadow-xs sm:text-sm", ring)
const button = cn(
  "inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium shadow-xs transition-colors pointer-coarse:h-11",
  ring
)

function Choices({
  type,
  options,
  chosen,
  onChoose,
}: {
  type: "radio" | "checkbox"
  options: string[]
  chosen: string[]
  onChoose: (option: string) => void
}) {
  return (
    <div className="grid gap-2">
      {options.map((option) => (
        <label
          key={option}
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 text-sm transition-colors hover:bg-muted/60 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
        >
          <input
            type={type}
            name="choice"
            checked={chosen.includes(option)}
            onChange={() => onChoose(option)}
            className="size-4 accent-primary outline-none"
          />
          {option}
        </label>
      ))}
    </div>
  )
}

export default function StepperDemo() {
  const [project, setProject] = React.useState(START)
  const [at, setAt] = React.useState(1)
  const [done, setDone] = React.useState(false)
  const id = React.useId()
  const step = STEPS[at]!
  const set = (change: Partial<Project>) => setProject({ ...project, ...change })

  function next(event: React.FormEvent) {
    event.preventDefault()
    if (at < STEPS.length - 1) setAt(at + 1)
    else setDone(true)
  }

  function again() {
    setDone(false)
    setAt(0)
  }

  const answers = {
    name: (
      <input
        value={project.name}
        onChange={(event) => set({ name: event.target.value })}
        aria-labelledby={`${id}name`}
        required
        className={cn(field, "h-11")}
      />
    ),
    audience: (
      <Choices type="radio" options={AUDIENCES} chosen={[project.audience]} onChoose={(audience) => set({ audience })} />
    ),
    channels: (
      <Choices
        type="checkbox"
        options={CHANNELS}
        chosen={project.channels}
        onChoose={(channel) =>
          set({ channels: CHANNELS.filter((each) => project.channels.includes(each) !== (each === channel)) })
        }
      />
    ),
    facts: (
      <textarea
        rows={4}
        value={project.facts}
        onChange={(event) => set({ facts: event.target.value })}
        aria-labelledby={`${id}facts`}
        className={cn(field, "block resize-none leading-6")}
      />
    ),
    voice: <Choices type="radio" options={VOICES} chosen={[project.voice]} onChoose={(voice) => set({ voice })} />,
    review: (
      <dl className="divide-y rounded-lg border text-sm">
        {[project.name, project.audience, project.channels.join(", "), project.facts, project.voice].map((answer, index) => (
          <div key={STEPS[index]!.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 px-3.5 py-2.5">
            <dt className="text-muted-foreground">{STEPS[index]!.label}</dt>
            <dd className="break-words">{answer || "Nothing yet"}</dd>
          </div>
        ))}
      </dl>
    ),
  }[step.id]

  return (
    // As tall as the tallest step, so that the steps stay where they are.
    <div className="flex min-h-120 w-full max-w-3xl items-start">
      <div className="w-full rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 sm:p-7">
        <Stepper
          steps={STEPS}
          current={done ? "done" : step.id}
          onStepClick={done ? undefined : (id) => setAt(STEPS.findIndex((each) => each.id === id))}
        >
          {done ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">{project.name} is ready to plan.</p>
              <button type="button" onClick={again} className={cn(button, "border bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50")}>
                Start another
              </button>
            </div>
          ) : (
            <form onSubmit={next}>
              <h3 id={`${id}${step.id}`} className="font-medium">
                {step.question}
              </h3>
              <div className="mt-4">{answers}</div>
              <div className="mt-6 flex justify-between gap-2">
                <button
                  type="button"
                  disabled={at === 0}
                  onClick={() => setAt(at - 1)}
                  className={cn(button, "border bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 disabled:pointer-events-none disabled:opacity-50")}
                >
                  Back
                </button>
                <button type="submit" className={cn(button, "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90")}>
                  {at < STEPS.length - 1 ? "Continue" : "Create project"}
                </button>
              </div>
            </form>
          )}
        </Stepper>
      </div>
    </div>
  )
}
