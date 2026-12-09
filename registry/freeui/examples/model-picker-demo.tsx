"use client"

import * as React from "react"

import { ModelPicker, type ModelOption } from "@/registry/freeui/ui/model-picker"

const MODELS: ModelOption[] = [
  { id: "kite-lite", name: "Kite Lite", description: "Quick answers to small questions", badge: "Fast" },
  { id: "kite", name: "Kite", description: "Balanced for everyday launch planning" },
  { id: "kite-max", name: "Kite Max", description: "Reasons step by step through big plans", badge: "New" },
]

export default function ModelPickerDemo() {
  const [model, setModel] = React.useState("kite")
  const name = MODELS.find((option) => option.id === model)?.name

  return (
    <div className="flex flex-col items-center gap-3">
      <ModelPicker models={MODELS} value={model} onValueChange={setModel} />
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{name}</span> answers your next question.
      </p>
    </div>
  )
}
