import Link from "next/link"

import { demos } from "@/__registry__/demos"
import { cn } from "@/lib/utils"
import { getEntriesByTitle, kinds } from "@/registry/catalog"

/**
 * Every component or motion item, by category and then from A to Z, each with its live preview. Motion
 * pieces need room to move, so each has a row to itself.
 */
export function ItemGrid({ kind }: { kind: "component" | "motion" }) {
  const entries = getEntriesByTitle(kind)
  const { path, categories } = kinds[kind]
  const wide = kind === "motion"

  return categories.map((category) => {
    const items = entries.filter((entry) => entry.category === category.id)
    if (!items.length) return null
    return (
      <section key={category.id} aria-labelledby={`cat-${category.id}`} className="flex scroll-mt-24 flex-col gap-4">
        <h2 id={`cat-${category.id}`} className="font-display scroll-mt-24 text-xl font-medium tracking-tight">
          {category.title}
        </h2>
        <div className={cn("grid gap-4", wide ? "gap-6" : "md:grid-cols-2")}>
          {items.map((entry) => {
            const Demo = demos[entry.name]
            return (
              <div
                key={entry.name}
                className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30"
              >
                <div className={cn("relative isolate flex min-h-72 flex-1 items-center justify-center overflow-hidden border-b px-6 py-6", wide && "sm:min-h-96 sm:p-10")}>
                  {Demo ? <Demo /> : null}
                </div>
                <Link href={`/${path}/${entry.name}`} className="flex flex-col gap-1 p-4 outline-none focus-visible:bg-muted/60">
                  <span className="font-medium">{entry.title}</span>
                  <span className="line-clamp-2 text-sm text-muted-foreground">{entry.description}</span>
                </Link>
              </div>
            )
          })}
        </div>
      </section>
    )
  })
}
