"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { FilterBar, type Filter, type FilterValue } from "@/registry/freeui/ui/filter-bar"

const DRAFTS = [
  { title: "Kite 3.0, the short version", status: "In review", channel: "Blog", person: "Amara Mensah" },
  { title: "A whole launch on one screen", status: "Draft", channel: "Blog", person: "Mateo Ruiz" },
  { title: "What changed in December", status: "Scheduled", channel: "Changelog", person: "Hana Kim" },
  { title: "What forty launches taught us", status: "Draft", channel: "Newsletter", person: "Lena Okafor" },
  { title: "Bring a plan over from a spreadsheet", status: "Returned", channel: "Blog", person: "Tomas Silva" },
  { title: "Our year in launches", status: "Draft", channel: "Newsletter", person: "Jonas Tamm" },
  { title: "Launch day, hour by hour", status: "Returned", channel: "Blog", person: "Nina Petrova" },
  { title: "New prices from January", status: "In review", channel: "Newsletter", person: "Amara Mensah" },
]

type Column = "status" | "channel" | "person"

/** A filter by one column, with an option for everything that is in it. */
function filterBy(id: Column, label: string, values: string[]): Filter {
  const count = (value: string) => DRAFTS.filter((draft) => draft[id] === value).length
  return { id, label, options: values.map((value) => ({ value, label: value, count: count(value) })) }
}

const FILTERS = [
  filterBy("status", "Status", ["Draft", "In review", "Returned", "Scheduled"]),
  filterBy("channel", "Channel", ["Blog", "Changelog", "Newsletter"]),
  filterBy("person", "Person", [...new Set(DRAFTS.map((draft) => draft.person))].sort()),
]

export default function FilterBarDemo() {
  const reduce = useReducedMotion()
  const [value, setValue] = React.useState<FilterValue>({ status: ["Draft", "Returned"], channel: ["Blog"] })
  const drafts = DRAFTS.filter((draft) =>
    FILTERS.every(({ id }) => !value[id]?.length || value[id].includes(draft[id as Column]))
  )

  return (
    // Held at the top of the preview, so the bar stays where it is as the list gets longer.
    <div className="w-full max-w-3xl self-start">
      {/* As much --bleed as there is padding around it, so that the chips run out to the edges of a phone. */}
      <FilterBar
        filters={FILTERS}
        value={value}
        onValueChange={setValue}
        results={drafts.length}
        className="[--bleed:2.5rem]"
      />
      <ul role="list" aria-label="Drafts" className="relative mt-4 border-t text-sm">
        <AnimatePresence mode="popLayout" initial={false}>
          {drafts.map(({ title, status, channel, person }) => (
            <motion.li
              key={title}
              layout="position"
              // Those that stay move out of the way first.
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2, delay: reduce ? 0 : 0.15 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 32 }}
              className="flex w-full items-center gap-3 border-b py-3"
            >
              <span
                aria-hidden
                className="size-8 shrink-0 rounded-full bg-muted bg-cover"
                style={{ backgroundImage: `url(/images/people/${person.toLowerCase().replace(" ", "-")}.webp)` }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{title}</span>
                <span className="block truncate text-muted-foreground">
                  {person}, {channel}
                </span>
              </span>
              <span className="shrink-0 text-muted-foreground">{status}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {drafts.length ? null : (
        <motion.p
          // Once those that were there are gone.
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, delay: 0.15 }}
          className="py-10 text-center text-sm text-muted-foreground"
        >
          No draft is all of that. Take a filter off.
        </motion.p>
      )}
    </div>
  )
}
