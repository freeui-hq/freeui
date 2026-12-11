"use client"

import * as React from "react"

import { AnimatedCombobox, type ComboboxOption } from "@/registry/freeui/ui/animated-combobox"

const PROJECTS: ComboboxOption[] = [
  { value: "kite-3", label: "Kite 3.0", description: "The spring release, out on March 9" },
  { value: "timeline", label: "Timeline view", description: "A whole launch on one screen" },
  { value: "import", label: "Spreadsheet import", description: "Bring a plan over from a spreadsheet" },
  { value: "iphone", label: "Kite for iPhone", description: "Check things off from anywhere" },
  { value: "pricing", label: "New pricing", description: "One plan fewer, from January 4" },
]

const SOURCES: ComboboxOption[] = [
  { value: "brief", label: "Launch brief", group: "Documents" },
  { value: "interviews", label: "Customer interviews", group: "Documents" },
  { value: "questions", label: "Pricing questions", group: "Documents" },
  { value: "style", label: "Style guide", group: "Documents" },
  { value: "changelog", label: "Changelog", group: "Website" },
  { value: "help", label: "Help centre", group: "Website" },
  { value: "roadmap", label: "Public roadmap", group: "Website" },
]

export default function AnimatedComboboxDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <AnimatedCombobox label="Project" options={PROJECTS} defaultValue="kite-3" placeholder="Choose a project" />
      <AnimatedCombobox
        multiple
        label="Sources"
        description="What the draft is written from."
        options={SOURCES}
        defaultValue={["brief", "changelog"]}
        placeholder="Add a source"
      />
    </div>
  )
}
