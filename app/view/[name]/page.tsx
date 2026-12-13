import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FrameHeight } from "@/components/site/frame-height"
import { PreviewLinks } from "@/components/site/preview-links"
import { demos } from "@/__registry__/demos"
import { getEntry, registry } from "@/registry/catalog"

export const metadata: Metadata = { robots: { index: false } }

// The site is a static export, so only names in the catalogue exist.
export const dynamicParams = false

export function generateStaticParams() {
  return registry.map((entry) => ({ name: entry.name }))
}

export default async function ViewPage({ params }: PageProps<"/view/[name]">) {
  const { name } = await params
  const entry = getEntry(name)
  const Demo = demos[name]
  if (!entry || !Demo) notFound()

  return (
    <FrameHeight>
      <PreviewLinks>
        {entry.kind !== "component" && entry.kind !== "motion" ? (
          <Demo />
        ) : (
          <div className="flex min-h-dvh items-center justify-center p-10">
            <Demo />
          </div>
        )}
      </PreviewLinks>
    </FrameHeight>
  )
}
