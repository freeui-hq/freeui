import type { Metadata } from "next"

import { iconComponents } from "@/__registry__/icons"
import { icons } from "@/registry/icons"

export const metadata: Metadata = { robots: { index: false } }

/** Every icon at rest, without the site around it: what the screenshot test compares. */
export default function IconSheet() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 p-6">
      {icons.map((icon) => {
        const Icon = iconComponents[icon.name]
        return (
          <li key={icon.name} data-icon={icon.name} className="flex flex-col items-center gap-1.5 rounded-lg border p-3">
            {Icon ? <Icon trigger="none" /> : null}
            <span className="w-full truncate text-center text-[10px] text-muted-foreground">{icon.name}</span>
          </li>
        )
      })}
    </ul>
  )
}
