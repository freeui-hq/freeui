import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ItemPage } from "@/components/site/item-page"
import { getEntries, getEntry } from "@/registry/catalog"

export function generateStaticParams() {
  return getEntries("block").map((entry) => ({ name: entry.name }))
}

export async function generateMetadata({ params }: PageProps<"/blocks/[name]">): Promise<Metadata> {
  const entry = getEntry((await params).name)
  if (!entry || entry.kind !== "block") return {}
  return { title: entry.title, description: entry.description }
}

export default async function BlockPage({ params }: PageProps<"/blocks/[name]">) {
  const entry = getEntry((await params).name)
  if (!entry || entry.kind !== "block") notFound()
  return <ItemPage entry={entry} />
}
