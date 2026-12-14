import { registryItemUrl, siteConfig } from "@/config/site"
import { kinds, type RegistryEntry } from "@/registry/catalog"
import { sampleProduct } from "@/registry/samples"

/** The text behind every "Copy prompt" button: everything an agent needs, nothing it doesn't. */
export function promptFor(entry: RegistryEntry) {
  const kindPath = kinds[entry.kind].path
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
    ...(entry.kind === "block" || entry.kind === "template"
      ? [
          "Its copy, names, figures and photos are made-up samples. Replace them with this product's own, and leave out logos, figures and quotes it does not really have.",
        ]
      : []),
  ].join("\n")
}

export const sitePrompt = [
  `Build this site with FreeUI (${siteConfig.url}), a free library of animated React components and page blocks.`,
  "",
  `1. Read ${siteConfig.url}/llms.txt to see every component and block, with notes on when to use each, and its rules for pages that do not look generated.`,
  `2. Decide the look first: the brand's colour as --primary and a typeface that suits the product; ${siteConfig.url}/themes writes the CSS and the next/font code for both.`,
  "3. Install what you need with the shadcn CLI, e.g. npx shadcn@latest add " + registryItemUrl("marquee"),
  "4. Compose pages from blocks first, then adjust copy and layout. Keep the shadcn/ui theme tokens so colours stay consistent.",
  "5. Show logos, figures, quotes and photos only when they are real; otherwise leave those sections out.",
  "6. Use motion sparingly: one memorable moment per page beats an animation on every section.",
  `7. Before you finish, replace every sample: ${sampleProduct} and the other made-up companies, people and figures, and photos that load from ${siteConfig.url}/images.`,
].join("\n")
