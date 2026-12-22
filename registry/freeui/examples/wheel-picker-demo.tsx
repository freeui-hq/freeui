"use client"

import * as React from "react"

import { WheelPicker, WheelPickerGroup } from "@/registry/freeui/ui/wheel-picker"

const DAYS = ["Mon 4 May", "Tue 5 May", "Wed 6 May", "Thu 7 May", "Fri 8 May", "Sat 9 May", "Sun 10 May"].map((value) => ({ value }))
const HOURS = Array.from({ length: 12 }, (_, i) => ({ value: `${i + 9}`.padStart(2, "0") }))
const MINUTES = Array.from({ length: 12 }, (_, i) => ({ value: `${i * 5}`.padStart(2, "0") }))

export default function WheelPickerDemo() {
  const [day, setDay] = React.useState("Thu 7 May")
  const [hour, setHour] = React.useState("14")
  const [minute, setMinute] = React.useState("30")

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <WheelPickerGroup aria-label="Collection time" className="w-full max-w-80">
        <WheelPicker aria-label="Day" options={DAYS} value={day} onValueChange={setDay} className="min-w-32" />
        <WheelPicker aria-label="Hour" options={HOURS} value={hour} onValueChange={setHour} />
        <WheelPicker aria-label="Minute" options={MINUTES} value={minute} onValueChange={setMinute} />
      </WheelPickerGroup>
      <p aria-live="polite" className="text-muted-foreground text-sm">
        We collect it on{" "}
        <span className="text-foreground font-medium tabular-nums">
          {day}, {hour}:{minute}
        </span>
      </p>
    </div>
  )
}
