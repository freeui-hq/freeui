"use client"

import { SegmentedControl } from "@/components/ui/segmented-control"
import { sameDay } from "@/lib/finance/dates"
import { useAppState } from "@/lib/store"

/** How far back a chart can look, in months. */
const RANGES = [
  { months: 1, label: "1M" },
  { months: 3, label: "3M" },
  { months: 6, label: "6M" },
  { months: 12, label: "1Y" },
]

/** Chooses how far back a chart looks. There is nothing to choose while the shortest range has all there is. */
export function RangeControl({
  months,
  onChange,
  from = 1,
}: {
  months: number
  onChange: (months: number) => void
  /** The shortest range to offer. */
  from?: number
}) {
  const { since, today } = useAppState()
  if (since > sameDay(today, -from)) return null
  return (
    <SegmentedControl
      size="sm"
      aria-label="Range"
      options={RANGES.filter((range) => range.months >= from).map((range) => ({ value: String(range.months), label: range.label }))}
      value={String(months)}
      onValueChange={(value) => onChange(Number(value))}
    />
  )
}
