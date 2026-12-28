import type { Metadata } from "next"
import Link from "next/link"

import { ItemGrid } from "@/components/site/item-grid"
import { getEntries, kinds } from "@/registry/catalog"

export const metadata: Metadata = {
  title: "Motion",
  description:
    "Animation for React: scroll effects, moving text, pointer and gesture effects, layout transitions, loops and animated backgrounds. Free and MIT licensed.",
}

const link =
  "rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function MotionPage() {
  const entries = getEntries("motion")
  const categories = kinds.motion.categories.filter((category) => entries.some((entry) => entry.category === category.id))

  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Motion</h1>
        <p className="text-lg text-muted-foreground">
          {entries.length} pieces whose job is to move: wrap your own content in them, or drop them in as the moving
          part. Each one respects reduced motion. They share one{" "}
          <Link href="/docs/motion" className={link}>
            motion language
          </Link>
          , so they sit well together.
        </p>
        <nav aria-label="Motion categories" className="flex flex-wrap gap-2 pt-2">
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#cat-${category.id}`}
              className="rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {category.title}
            </a>
          ))}
        </nav>
      </header>
      <ItemGrid kind="motion" />
    </div>
  )
}
