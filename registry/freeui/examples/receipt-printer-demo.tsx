"use client"

import * as React from "react"

import { ReceiptPrinter } from "@/registry/freeui/ui/receipt-printer"

/** Bar widths, in px, for a code that means nothing. */
const BARS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2]

export default function ReceiptPrinterDemo() {
  const [order, setOrder] = React.useState(1)
  const [torn, setTorn] = React.useState(false)

  return (
    <div className="flex w-full flex-col items-center">
      <ReceiptPrinter
        key={order}
        heading={
          <>
            <p className="text-sm font-semibold">Kite Supply</p>
            <p className="text-muted-foreground">Order 1042 · Thu 9:41</p>
          </>
        }
        lines={[
          { id: "components", label: "Components", detail: "All of them", value: "$0.00" },
          { id: "templates", label: "Templates", detail: "Whole sites", value: "$0.00" },
          { id: "account", label: "Account", detail: "Not needed", value: "$0.00" },
        ]}
        total={{ label: "Total", value: "$0.00" }}
        footer={
          <>
            <span aria-hidden className="flex h-9 justify-center gap-[2px]">
              {BARS.map((width, i) => (
                <span key={i} className="bg-foreground h-full" style={{ width }} />
              ))}
            </span>
            <p className="text-muted-foreground mt-3">Thank you. Keep this one.</p>
          </>
        }
        tearLabel={torn ? null : "Tear off"}
        onTear={() => setTorn(true)}
      />
      {torn ? (
        <button
          type="button"
          onClick={() => {
            setTorn(false)
            setOrder(order + 1)
          }}
          className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] pointer-coarse:h-11"
        >
          Print another
        </button>
      ) : null}
    </div>
  )
}
