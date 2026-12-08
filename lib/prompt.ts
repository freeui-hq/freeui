import { registryItemUrl, siteConfig } from "@/config/site"
import type { RegistryEntry } from "@/registry/catalog"

/** The text behind every "Copy prompt" button: everything an agent needs, nothing it doesn't. */
export function promptFor(entry: RegistryEntry) {
  const kindPath = entry.kind === "block" ? "blocks" : "components"
  return [
    `Add the FreeUI ${entry.kind} "${entry.title}" to this project.`,
    "",
    `What it is: ${entry.description}`,
    `When to use it: ${entry.whenToUse}`,
    "",
    `Install: npx shadcn@latest add ${registryItemUrl(entry.name)}`,
    `Docs, props and example: ${siteConfig.url}/${kindPath}/${entry.name}`,
    `Full catalogue for choosing other pieces: ${siteConfig.url}/llms.txt`,
    "",
    "Keep the project's existing shadcn/ui theme tokens (bg-background, text-foreground, bg-primary, border-border). Do not hardcode colours, and keep the component's reduced-motion handling.",
  ].join("\n")
}

export const sitePrompt = [
  `Build this site with FreeUI (${siteConfig.url}), a free library of animated React components and page blocks.`,
  "",
  `1. Read ${siteConfig.url}/llms.txt to see every component and block, with notes on when to use each.`,
  "2. Install what you need with the shadcn CLI, e.g. npx shadcn@latest add " + registryItemUrl("marquee"),
  "3. Compose pages from blocks first, then adjust copy and layout. Keep the shadcn/ui theme tokens so colours stay consistent.",
  "4. Use motion sparingly: one memorable moment per page beats an animation on every section.",
].join("\n")
