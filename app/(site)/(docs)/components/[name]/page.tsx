import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ItemPage } from "@/components/site/item-page"
import { getEntries, getEntry } from "@/registry/catalog"

export function generateStaticParams() {
  return getEntries("component").map((entry) => ({ name: entry.name }))
}

export async function generateMetadata({ params }: PageProps<"/components/[name]">): Promise<Metadata> {
  const entry = getEntry((await params).name)
  if (!entry || entry.kind !== "component") return {}
  return { title: entry.title, description: entry.description }
}

export default async function ComponentPage({ params }: PageProps<"/components/[name]">) {
  const entry = getEntry((await params).name)
  if (!entry || entry.kind !== "component") notFound()
  return <ItemPage entry={entry} />
}
