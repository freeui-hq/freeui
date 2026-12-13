"use client"

import * as React from "react"

import { FilterGrid } from "@/registry/freeui/ui/filter-grid"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

const launches = [
  { id: "atlas", name: "Atlas maps", team: "Design", day: 4 },
  { id: "harbour", name: "Harbour beta", team: "Engineering", day: 11 },
  { id: "spring", name: "Spring release", team: "Marketing", day: 2 },
  { id: "palette", name: "New palette", team: "Design", day: 9 },
  { id: "webinar", name: "Kite webinar", team: "Marketing", day: 23 },
  { id: "sync", name: "Calendar sync", team: "Engineering", day: 6 },
]

const teams = ["All", "Design", "Engineering", "Marketing"]

export default function FilterGridDemo() {
  const [team, setTeam] = React.useState("All")
  const [sort, setSort] = React.useState("date")

  const shown = launches
    .filter((launch) => team === "All" || launch.team === team)
    .toSorted((a, b) => (sort === "date" ? a.day - b.day : a.name.localeCompare(b.name)))

  return (
    // From sm, a fixed height keeps the controls still when the grid has fewer rows.
    <div className="flex w-full max-w-lg flex-col gap-3 sm:h-56">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          aria-label="Team"
          size="sm"
          value={team}
          onValueChange={setTeam}
          options={teams.map((value) => ({
            value,
            label: value === "Engineering" ? "Eng" : value,
          }))}
        />
        <SegmentedControl
          aria-label="Sort by"
          size="sm"
          value={sort}
          onValueChange={setSort}
          options={[
            { value: "date", label: "Date" },
            { value: "name", label: "A–Z" },
          ]}
        />
      </div>
      <p role="status" className="sr-only">
        {shown.length} launches
      </p>
      <FilterGrid items={shown} getKey={(launch) => launch.id} className="gap-2 sm:grid-cols-3">
        {(launch) => (
          <div className="bg-card text-card-foreground flex h-full flex-col gap-1 rounded-lg border p-3">
            <span className="text-muted-foreground text-xs">{launch.team}</span>
            <span className="text-sm leading-tight font-medium">{launch.name}</span>
            <span className="text-muted-foreground mt-auto pt-2 text-xs tabular-nums">
              May {launch.day}
            </span>
          </div>
        )}
      </FilterGrid>
    </div>
  )
}
