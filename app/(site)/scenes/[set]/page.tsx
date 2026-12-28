import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CopyPromptButton } from "@/components/site/copy-prompt-button"
import { setPrompt } from "@/lib/scenes/prompts"
import { cn } from "@/lib/utils"
import { getEntry } from "@/registry/catalog"
import { photoPath, photoSets, type Photo, type PhotoSet } from "@/registry/photos"

// The site is a static export, so only the sets in registry/photos.ts exist.
export const dynamicParams = false

export function generateStaticParams() {
  return photoSets.map((set) => ({ set: set.id }))
}

const getSet = (id: string) => photoSets.find((set) => set.id === id)

export async function generateMetadata({ params }: PageProps<"/scenes/[set]">): Promise<Metadata> {
  const set = getSet((await params).set)
  if (!set) return {}
  return { title: `${set.title} photos`, description: `${set.description} ${set.photos.length} photos, free under CC0.` }
}

/** The FreeUI template each set was shot for, when there is one. */
const templateFor: Record<string, string> = {
  "coastal-kitchen": "restaurant",
  "pine-cabins": "stay",
  townhouses: "homes",
  upland: "outdoor-shop",
}

// Each photo keeps its shape, and wide ones take two columns, so a set reads as a contact sheet.
const box: Record<Photo["aspect"], string> = {
  "21:9": "aspect-[21/9]",
  "16:9": "aspect-video",
  "3:2": "aspect-[3/2]",
  "4:3": "aspect-[4/3]",
  "1:1": "aspect-square",
  "9:16": "aspect-[9/16]",
}
const span: Partial<Record<Photo["aspect"], string>> = {
  "21:9": "sm:col-span-2",
  "16:9": "sm:col-span-2",
  "9:16": "sm:row-span-2",
}

export default async function ScenePage({ params }: PageProps<"/scenes/[set]">) {
  const set = getSet((await params).set)
  if (!set) notFound()
  const template = getEntry(templateFor[set.id] ?? "")
  const index = photoSets.indexOf(set)
  const next = photoSets[(index + 1) % photoSets.length]!

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-12 sm:px-6 lg:py-16">
      <header className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            <Link href="/scenes" className="hover:text-foreground">
              Scenes
            </Link>
            <span className="px-2" aria-hidden>
              /
            </span>
            {set.mood}
          </p>
          <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">{set.title}</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{set.description}</p>
          <p className="text-sm">For: {set.suits.join(" · ")}</p>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/scenes/hero-builder?set=${set.id}`}
              className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Open in Hero Builder
            </Link>
            <CopyPromptButton prompt={setPrompt(set)} label="Copy prompt for your AI" />
          </div>
          <p className="max-w-sm text-sm text-muted-foreground lg:text-right">
            The prompt tells an agent where each photo goes, in any stack, and how to make more in this style.
            {template ? (
              <>
                {" "}
                With FreeUI, the{" "}
                <Link href={`/templates/${template.name}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {template.title}
                </Link>{" "}
                template is built on this set.
              </>
            ) : null}
          </p>
        </div>
      </header>

      <details className="max-w-3xl rounded-lg border px-4 py-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer font-medium text-foreground">The art direction every photo here starts from</summary>
        <p className="mt-2 leading-6">{set.style}</p>
      </details>

      <ul className="grid grid-flow-dense gap-x-5 gap-y-8 sm:grid-cols-3">
        {set.photos.map((photo) => (
          <PhotoTile key={photo.id} set={set} photo={photo} />
        ))}
      </ul>

      <p className="border-t pt-8 text-sm text-muted-foreground">
        Next set:{" "}
        <Link href={`/scenes/${next.id}`} className="font-medium text-foreground underline-offset-4 hover:underline">
          {next.title}
        </Link>
        , {next.mood.toLowerCase()}.
      </p>
    </div>
  )
}

function PhotoTile({ set, photo }: { set: PhotoSet; photo: Photo }) {
  const day = photoPath(set.id, photo.id)
  const night = photo.night ? photoPath(set.id, photo.id, true) : null
  return (
    <li className={cn("flex flex-col gap-2", span[photo.aspect])}>
      <div className={cn("relative overflow-hidden rounded-lg bg-muted", box[photo.aspect], photo.aspect === "9:16" && "sm:aspect-auto sm:flex-1")}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image optimiser */}
        <img src={day} alt={photo.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        {/* The right half shows the night version, which shares the day photo's layout. */}
        {night ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={night} alt="" loading="lazy" decoding="async" className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover object-right sm:block" />
        ) : null}
        {night ? <span className="absolute top-2 right-2 hidden rounded-full bg-black/55 px-2 py-0.5 text-xs text-white sm:block">Day | Night</span> : null}
      </div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="font-medium">
          {photo.id} <span className="font-normal text-muted-foreground">{photo.aspect}</span>
        </p>
        <p className="flex shrink-0 gap-3">
          <a href={day} download className="underline-offset-4 hover:underline">
            Download
          </a>
          {night ? (
            <a href={night} download className="underline-offset-4 hover:underline">
              Night
            </a>
          ) : null}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">{photo.use}</p>
      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer">Prompt</summary>
        <p className="mt-1 leading-6">{photo.prompt}</p>
        {photo.night ? <p className="mt-1 leading-6">Night: {photo.night}</p> : null}
      </details>
    </li>
  )
}
