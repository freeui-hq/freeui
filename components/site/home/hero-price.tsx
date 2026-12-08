"use client"

import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

/** The one orchestrated moment on the page: a typical UI-kit price rolls down to nothing. */
export function HeroPrice() {
  return (
    <NumberTicker
      value={0}
      from={249}
      delay={0.9}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
    />
  )
}
