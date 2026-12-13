import Link from "next/link"

import { demos } from "@/__registry__/demos"
import { getEntries, kinds } from "@/registry/catalog"

/** Every component or motion item, by category, each with its live preview. */
export function ItemGrid({ kind }: { kind: "component" | "motion" }) {
  const entries = getEntries(kind)
  const { path, categories } = kinds[kind]

  return categories.map((category) => {
    const items = entries.filter((entry) => entry.category === category.id)
    if (!items.length) return null
    return (
      <section key={category.id} aria-labelledby={`cat-${category.id}`} className="flex scroll-mt-24 flex-col gap-4">
        <h2 id={`cat-${category.id}`} className="font-display scroll-mt-24 text-xl font-semibold tracking-tight">
          {category.title}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((entry) => {
            const Demo = demos[entry.name]
            return (
              <div
                key={entry.name}
                className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-md"
              >
                <div className="relative isolate flex min-h-72 flex-1 items-center justify-center overflow-hidden border-b px-6 py-6">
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
