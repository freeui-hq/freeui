"use client"

import * as React from "react"

import { CitationEditor, type CitedSentence, type CitedSource } from "@/registry/freeui/ui/citation-editor"

const SOURCES: CitedSource[] = [
  {
    id: "plan",
    title: "Launch plan: Kite on phones",
    quote: "Both apps go out by hand on Tuesday, February 23, at 9:00, on every plan.",
    url: "https://help.kite.example/plans/phones",
    meta: "Checked by Mateo Ruiz, valid until February 23",
  },
  {
    id: "beta",
    title: "Beta report, November",
    quote: "240 people ran 61 launches from a phone, and 71% of them opened the app every working day.",
    url: "https://help.kite.example/reports/beta-november",
    meta: "Checked by Hana Kim, valid until March",
  },
  {
    id: "offline",
    title: "Working without a signal",
    quote: "Changes are kept on the phone and sync as soon as it is back online.",
    url: "https://help.kite.example/phones/offline",
    meta: "Checked by Lena Okafor, valid until June",
  },
  {
    id: "security",
    title: "Security overview",
    quote: "Launch data is encrypted on the phone and on its way to Kite.",
    url: "https://help.kite.example/security",
    meta: "Checked by Jonas Tamm, valid until May",
  },
]

const DRAFT: CitedSentence[] = [
  { id: "1", text: "Kite comes to iPhone and Android on Tuesday, February 23.", sources: ["plan"] },
  { id: "2", text: "It puts the checklist, the timeline and every owner in your pocket." },
  {
    id: "3",
    text: "Most launches slip in their last two days, when half the team is away from a desk.",
    issue: "Needs a source",
  },
  { id: "4", text: "In the beta, 240 people ran 61 launches from a phone.", sources: ["beta"], paragraph: true },
  { id: "5", text: "Seven in ten opened the app every working day.", sources: ["beta"] },
  { id: "6", text: "It works on a plane too, and catches up when you land.", sources: ["offline", "beta"] },
  {
    id: "7",
    text: "Your plans are encrypted on the phone and on their way to Kite.",
    sources: ["security"],
    paragraph: true,
  },
  { id: "8", text: "No other planning app goes that far.", issue: "Needs a source" },
  { id: "9", text: "The app is free on every plan.", sources: ["plan"] },
]

export default function CitationEditorDemo() {
  const [sentences, setSentences] = React.useState(DRAFT)
  return (
    <CitationEditor
      title="Kite on your phone"
      sentences={sentences}
      sources={SOURCES}
      onSentencesChange={setSentences}
      className="w-full max-w-xl rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 sm:p-6"
    />
  )
}
