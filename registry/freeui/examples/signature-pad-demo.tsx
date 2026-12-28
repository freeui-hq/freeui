"use client"

import * as React from "react"

import { SignaturePad } from "@/registry/freeui/ui/signature-pad"

export default function SignaturePadDemo() {
  const [signed, setSigned] = React.useState(false)

  return (
    <div className="w-full max-w-md">
      <p className="mb-1 text-sm font-semibold">Delivery note 1042</p>
      <p className="text-muted-foreground mb-4 text-sm">One oak table, four chairs. Received in good order.</p>
      <SignaturePad aria-label="Signature for delivery note 1042" onValueChange={(signature) => setSigned(signature !== null)} />
      <button
        type="button"
        disabled={!signed}
        className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition-[background-color,opacity] outline-none focus-visible:ring-[3px] disabled:opacity-40 pointer-coarse:h-11"
      >
        Accept the delivery
      </button>
    </div>
  )
}
