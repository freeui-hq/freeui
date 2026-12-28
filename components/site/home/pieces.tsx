"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { cn } from "@/lib/utils"
import { ApprovalCard } from "@/registry/freeui/blocks/approval-card"
import { PromptComposer } from "@/registry/freeui/blocks/prompt-composer"
import { UsageMeter } from "@/registry/freeui/ui/usage-meter"

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const SPEND = [
  { label: "Kite Flash", cost: 4.2, tokens: 323_000 },
  { label: "Kite Pro", cost: 6.1, tokens: 96_000 },
  { label: "Kite Vision", cost: 3.2, tokens: 24_000 },
]

const MODELS = [
  { id: "kite", name: "Kite", description: "Balanced for everyday launch planning" },
  { id: "kite-max", name: "Kite Max", description: "Reasons step by step through big plans" },
]

/** Pieces whose demo shows several of them, or a stage of its own, shown here as one. */
function OneApprovalCard() {
  return (
    <ApprovalCard
      className="w-full"
      title="Send the launch email to 1,240 customers"
      agent="Kite agent"
      tool="email.send"
      summary="One email, to everyone who asked to hear about the launch."
      risk="medium"
      details={[
        { label: "To", value: "1,240 customers" },
        { label: "Subject", value: "Plan your next launch on one timeline" },
        { label: "Reply to", value: "lena@kite.example" },
      ]}
      onApprove={() => wait(800)}
      onDeny={() => wait(500)}
    />
  )
}

function OneUsageMeter() {
  return (
    <UsageMeter
      className="w-full"
      cost={13.5}
      budget={40}
      tokens={443_000}
      title="Agent spend"
      period="March"
      breakdown={SPEND}
      history={[21.4, 26.8, 24.1, 31.2, 29.6, 36.5]}
    />
  )
}

function OnePromptComposer() {
  const [busy, setBusy] = React.useState(false)
  React.useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setBusy(false), 2000)
    return () => window.clearTimeout(timer)
  }, [busy])
  return (
    <PromptComposer
      models={MODELS}
      defaultModel="kite"
      placeholder="Message Kite"
      status={busy ? "streaming" : "idle"}
      onSubmit={() => setBusy(true)}
      onStop={() => setBusy(false)}
    />
  )
}

type Show = {
  Component: React.ComponentType
  /**
   * What the piece brings with it. "card" draws its own surface. "page" is a block, which also comes
   * with a page's padding, and "first" is one whose demo adds a control under it. The rest are bare
   * and need a surface to sit on.
   */
  as?: "card" | "page" | "first"
  zoom?: number
}

const PIECES: Record<string, Show> = {
  "approval-card": { Component: OneApprovalCard, as: "card", zoom: 0.85 },
  "usage-meter": { Component: OneUsageMeter, as: "card", zoom: 0.85 },
  "prompt-composer": { Component: OnePromptComposer, as: "card", zoom: 0.85 },
  "agent-steps": { Component: dynamic(() => import("@/registry/freeui/examples/agent-steps-demo")), as: "first", zoom: 0.82 },
  "agent-tree": { Component: dynamic(() => import("@/registry/freeui/examples/agent-tree-demo")), as: "first", zoom: 0.8 },
  "tool-call": { Component: dynamic(() => import("@/registry/freeui/examples/tool-call-demo")), as: "first", zoom: 0.85 },
  "bar-chart": { Component: dynamic(() => import("@/registry/freeui/examples/bar-chart-demo")), as: "card", zoom: 0.8 },
  "donut-chart": { Component: dynamic(() => import("@/registry/freeui/examples/donut-chart-demo")), as: "card", zoom: 0.8 },
  "mix-slider": { Component: dynamic(() => import("@/registry/freeui/examples/mix-slider-demo")), as: "card", zoom: 0.82 },
  watchlist: { Component: dynamic(() => import("@/registry/freeui/examples/watchlist-demo")), as: "page", zoom: 0.8 },
  "area-chart": { Component: dynamic(() => import("@/registry/freeui/examples/area-chart-demo")), as: "card", zoom: 0.8 },
  sparkline: { Component: dynamic(() => import("@/registry/freeui/examples/sparkline-demo")), as: "card", zoom: 0.85 },
  "sign-in-card": { Component: dynamic(() => import("@/registry/freeui/examples/sign-in-card-demo")), as: "page", zoom: 0.8 },
  "animated-checkbox": { Component: dynamic(() => import("@/registry/freeui/examples/animated-checkbox-demo")), as: "card", zoom: 0.95 },
  "animated-combobox": { Component: dynamic(() => import("@/registry/freeui/examples/animated-combobox-demo")), zoom: 0.9 },
  "file-folder": { Component: dynamic(() => import("@/registry/freeui/examples/file-folder-demo")), zoom: 0.9 },
  "hold-button": { Component: dynamic(() => import("@/registry/freeui/examples/hold-button-demo")) },
  "otp-field": { Component: dynamic(() => import("@/registry/freeui/examples/otp-field-demo")), zoom: 0.8 },
  "receipt-printer": { Component: dynamic(() => import("@/registry/freeui/examples/receipt-printer-demo")), zoom: 0.9 },
  "signature-pad": { Component: dynamic(() => import("@/registry/freeui/examples/signature-pad-demo")), zoom: 0.9 },
  stepper: { Component: dynamic(() => import("@/registry/freeui/examples/stepper-demo")), zoom: 0.85 },
  "swipe-stack": { Component: dynamic(() => import("@/registry/freeui/examples/swipe-stack-demo")), zoom: 0.85 },
  "wallet-stack": { Component: dynamic(() => import("@/registry/freeui/examples/wallet-stack-demo")), zoom: 0.9 },
  "wheel-picker": { Component: dynamic(() => import("@/registry/freeui/examples/wheel-picker-demo")), zoom: 0.9 },
}

export const isBare = (name: string) => !PIECES[name]!.as

/** A real, working piece, a little smaller than life. */
export function Piece({ name }: { name: string }) {
  const { Component, as, zoom } = PIECES[name]!
  return (
    <div
      style={{ zoom }}
      className={cn(
        "w-full min-w-0",
        (!as || as === "card") && "flex justify-center",
        (as === "page" || as === "first") && "*:max-w-none! *:p-0!",
        as === "first" && "*:*:not-first:hidden"
      )}
    >
      <Component />
    </div>
  )
}
