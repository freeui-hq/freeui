import type { ReactNode } from "react"

import { Marquee } from "@/registry/freeui/ui/marquee"

const tags = ["React 19", "Tailwind CSS v4", "Motion", "TypeScript", "Next.js", "Vite", "shadcn/ui", "MIT licensed"]

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border bg-background px-4 py-1.5 text-sm font-medium whitespace-nowrap shadow-xs">
      {children}
    </span>
  )
}

export default function MarqueeDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Marquee pauseOnHover duration={30}>
        {tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Marquee>
      <Marquee pauseOnHover reverse duration={36}>
        {tags.toReversed().map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Marquee>
    </div>
  )
}
