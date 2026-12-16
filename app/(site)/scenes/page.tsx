import type { Metadata } from "next"
import Link from "next/link"

import { heroPhotos } from "@/lib/scenes/looks"
import { photoPath, photoSets } from "@/registry/photos"

export const metadata: Metadata = {
  title: "Scenes: free photo sets and a hero builder",
  description:
    "Sets of AI-generated photos in very different styles, free under CC0, each one art direction across every shape a page needs. Compose a first screen in the Hero Builder and copy it as HTML, React, Vue, Svelte or a prompt.",
}

export default function ScenesPage() {
  const photos = photoSets.reduce((sum, set) => sum + set.photos.length, 0)
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-20 px-4 py-14 sm:px-6 lg:py-20">
      <header className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div className="flex flex-col gap-6">
          <h1 className="font-display text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
            Photos that make a site look like somebody made it
          </h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">
            A page with a gradient where its photo should be is the first thing that gives an AI-built site away. Scenes
            gives you {photoSets.length} sets, {photos} photos in all, each shot in one art direction across every
            shape a page needs, with night versions for dark mode and the prompts that made them.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/scenes/hero-builder"
              className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Open the Hero Builder
            </Link>
            <a href="#sets" className="inline-flex h-11 items-center rounded-full border px-6 text-sm font-medium transition-colors hover:bg-muted">
              Browse the sets
            </a>
          </div>
        </div>
        <dl className="grid gap-6 text-sm sm:grid-cols-3 lg:grid-cols-1">
          {[
            ["Any stack", "Plain photos, plain HTML and CSS. Use them with React, Vue, Svelte, a CMS or a site builder, with or without FreeUI."],
            ["Any look", "The sets run from film-grain hospitality to flash-lit colour, neon nights and abstract glass. The builder sets type and colour from scratch."],
            ["Free under CC0", "AI-generated, so nothing in them is a real place or person. No credit, no licence fee, use them for anything."],
          ].map(([term, detail]) => (
            <div key={term} className="flex flex-col gap-1 border-l pl-4">
              <dt className="font-medium">{term}</dt>
              <dd className="leading-6 text-muted-foreground">{detail}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section id="sets" className="flex scroll-mt-32 flex-col gap-8">
        <h2 className="text-2xl font-semibold tracking-tight">The sets</h2>
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {photoSets.map((set) => {
            const cover = heroPhotos(set)[0] ?? set.photos[0]!
            const details = set.photos.filter((photo) => photo.aspect === "4:3" || photo.aspect === "1:1").slice(0, 3)
            return (
              <li key={set.id}>
                <Link href={`/scenes/${set.id}`} className="group flex flex-col gap-4">
                  <div className="grid aspect-[4/3] grid-cols-3 grid-rows-3 gap-1.5 overflow-hidden rounded-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image optimiser */}
                    <img
                      src={photoPath(set.id, cover.id)}
                      alt=""
                      loading="lazy"
                      className="col-span-3 row-span-2 size-full bg-muted object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
                    />
                    {details.map((photo) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={photo.id} src={photoPath(set.id, photo.id)} alt="" loading="lazy" className="size-full bg-muted object-cover" />
                    ))}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-lg font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">{set.title}</h3>
                      <span className="shrink-0 text-sm text-muted-foreground">{set.photos.length} photos</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{set.mood}</p>
                    <p className="text-sm">{set.suits.join(" · ")}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="grid gap-10 border-t pt-14 lg:grid-cols-3">
        <h2 className="text-2xl font-semibold tracking-tight">Three ways to use them</h2>
        <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-2">
          {[
            ["Download", "Each photo has a download link, a night version where it has one, and notes on where it goes on a page."],
            ["Hand it to your AI", "Every set has a prompt that tells an agent where each photo goes and how to make more in the same style, in whatever stack you use."],
            ["Compose a first screen", "Pick a photo, a layout, words, type and colour in the Hero Builder, then copy it as code for your framework."],
          ].map(([title, text], index) => (
            <li key={title} className="flex flex-col gap-2">
              <span className="font-display text-3xl font-semibold text-muted-foreground/60 tabular-nums">{index + 1}</span>
              <h3 className="font-medium">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
