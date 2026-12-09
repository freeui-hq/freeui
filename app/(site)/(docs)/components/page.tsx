import type { Metadata } from "next"
import Link from "next/link"

import { demos } from "@/__registry__/demos"
import { componentCategories, getEntries } from "@/registry/catalog"

export const metadata: Metadata = {
  title: "Components",
  description: "Animated React components for buttons, text, backgrounds, cards and layout. Free and MIT licensed.",
}

export default function ComponentsPage() {
  const entries = getEntries("component")

  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Components</h1>
        <p className="text-lg text-muted-foreground">
          {entries.length} small, reusable pieces. Every preview is live: hover, click and copy them here,
          then install the source into your project.
        </p>
      </header>
      {componentCategories.map((category) => {
        const items = entries.filter((entry) => entry.category === category.id)
        if (!items.length) return null
        return (
          <section key={category.id} aria-labelledby={`cat-${category.id}`} className="flex flex-col gap-4">
            <h2 id={`cat-${category.id}`} className="font-display text-xl font-semibold tracking-tight">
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
                    <Link
                      href={`/components/${entry.name}`}
                      className="flex flex-col gap-1 p-4 outline-none focus-visible:bg-muted/60"
                    >
                      <span className="font-medium">{entry.title}</span>
                      <span className="line-clamp-2 text-sm text-muted-foreground">{entry.description}</span>
                    </Link>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
