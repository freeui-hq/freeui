import type { Metadata } from "next"

import { HeroBuilder } from "@/components/scenes/hero-builder"

export const metadata: Metadata = {
  title: "Hero Builder",
  description:
    "Compose the first screen of a site from a photo, a layout, words, type and colour, see it on desktop and phone in light and dark, then copy it as HTML, React, Vue, Svelte or a prompt for your AI.",
}

export default function HeroBuilderPage() {
  return <HeroBuilder />
}
