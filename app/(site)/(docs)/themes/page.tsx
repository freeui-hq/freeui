import type { Metadata } from "next"

import { ThemeBuilder } from "@/components/site/theme-builder"

export const metadata: Metadata = {
  title: "Themes",
  description:
    "Pick a colour, greys, corner radius and typefaces, watch FreeUI components take them on, and copy the CSS variables and the next/font code into your shadcn/ui project.",
}

export default function ThemesPage() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Themes</h1>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          FreeUI items use only shadcn/ui theme variables, so one block of CSS restyles all of them. Pick a colour,
          greys, corners and typefaces, check the preview in light and dark, then copy the code.
        </p>
      </header>
      <ThemeBuilder />
    </article>
  )
}
