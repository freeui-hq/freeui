import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ItemPage } from "@/components/site/item-page"
import { getEntries, getEntry } from "@/registry/catalog"

// The site is a static export, so only names in the catalogue exist.
export const dynamicParams = false

export function generateStaticParams() {
  return getEntries("template").map((entry) => ({ name: entry.name }))
}

export async function generateMetadata({ params }: PageProps<"/templates/[name]">): Promise<Metadata> {
  const entry = getEntry((await params).name)
  if (!entry || entry.kind !== "template") return {}
  return { title: entry.title, description: entry.description }
}

export default async function TemplatePage({ params }: PageProps<"/templates/[name]">) {
  const entry = getEntry((await params).name)
  if (!entry || entry.kind !== "template") notFound()
  return <ItemPage entry={entry} />
}
