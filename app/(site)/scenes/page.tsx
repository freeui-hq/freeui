import type { Metadata } from "next"
import Link from "next/link"

import { SetCard } from "@/components/scenes/set-card"
import { heroPhotos } from "@/lib/scenes/looks"
import { photoPath, photoSets } from "@/registry/photos"

export const metadata: Metadata = {
  title: "Scenes: free photo sets and a hero builder",
  description:
    "Sets of AI-generated photos in very different styles, free under CC0, each one art direction across every shape a page needs. Compose a first screen in the Hero Builder and copy it as HTML, React, Vue, Svelte or a prompt.",
}

const heading = "font-display font-medium tracking-[-0.045em] leading-[1.05] text-balance"

export default function ScenesPage() {
  const photos = photoSets.reduce((sum, set) => sum + set.photos.length, 0)
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-28 px-4 pt-20 pb-24 sm:px-6">
      <section id="sets" className="flex scroll-mt-32 flex-col gap-14">
        <header className="flex flex-col gap-5">
          <h1 className={`${heading} max-w-4xl text-5xl sm:text-6xl`}>Photos that make a site look like somebody made it.</h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            {photoSets.length} sets, {photos} photos. Each set is one art direction across every shape a page needs. AI-generated, free under CC0,
            for any stack.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/scenes/hero-builder"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Open the Hero Builder
            </Link>
          </div>
        </header>
        <ul className="grid gap-x-4 gap-y-10 md:grid-cols-2">
          {photoSets.map((set, index) => {
            const cover = heroPhotos(set)[0] ?? set.photos[0]!
            // A tall photo loses most of itself in a wide card, so only the others take turns.
            const rest = set.photos.filter((photo) => photo !== cover && photo.aspect !== "9:16")
            return (
              <li key={set.id}>
                <SetCard
                  href={`/scenes/${set.id}`}
                  title={set.title}
                  mood={set.mood}
                  count={set.photos.length}
                  photos={[cover, ...rest].map((photo) => photoPath(set.id, photo.id))}
                  eager={index < 2}
                />
              </li>
            )
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-12">
        <div className={`${heading} max-w-3xl text-3xl sm:text-4xl`}>
          <h2>Use them however you build.</h2>
          <p className="text-muted-foreground">With FreeUI or without it.</p>
        </div>
        <ul className="grid gap-8 sm:grid-cols-3">
          {[
            ["Download", "Each photo has a download link, a night version where it has one, and notes on where it goes on a page."],
            ["Hand it to your AI", "Every set has a prompt that tells an agent where each photo goes and how to make more in the same style, in whatever stack you use."],
            ["Compose a first screen", "Pick a photo, a layout, words, type and colour in the Hero Builder, then copy it as code for your framework."],
          ].map(([title, text]) => (
            <li key={title} className="flex flex-col gap-2">
              <h3 className="font-medium">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
