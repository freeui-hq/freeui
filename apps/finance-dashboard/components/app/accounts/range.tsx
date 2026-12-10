"use client"

import { SegmentedControl } from "@/components/ui/segmented-control"

/** How far back a chart can look, in months. */
const RANGES = [
  { months: 1, label: "1M", words: "month" },
  { months: 3, label: "3M", words: "3 months" },
  { months: 6, label: "6M", words: "6 months" },
  { months: 12, label: "1Y", words: "year" },
]

/** "month", "3 months" or "year", to finish "in the past". */
export const rangeInWords = (months: number) => RANGES.find((range) => range.months === months)?.words ?? `${months} months`

/** Chooses how far back a chart looks. */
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
