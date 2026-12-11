import { apps } from "@/registry/apps"
import { kinds, registry } from "@/registry/catalog"

export type SearchEntry = {
  href: string
  title: string
  description: string
  group: "Pages" | "Components" | "Blocks" | "Templates"
  /** Words that should match but are not shown: install name, category, tags. */
  keywords: string
}

const pages: SearchEntry[] = [
  { href: "/docs", title: "Getting started", description: "What FreeUI is and how items install.", group: "Pages", keywords: "docs introduction how it works" },
  { href: "/docs#install", title: "Install", description: "Add any item to your app with the shadcn CLI.", group: "Pages", keywords: "npx shadcn add cli setup" },
  { href: "/docs#recipes", title: "Page recipes", description: "Which blocks make a whole page, in order, with one install command.", group: "Pages", keywords: "recipe page layout sections order landing pricing about contact blog" },
  { href: "/docs#ai", title: "Use with AI agents", description: "llms.txt, the shadcn MCP server and copy-ready prompts.", group: "Pages", keywords: "mcp llms prompt cursor claude agent skill" },
  { href: "/docs#contributing", title: "Contributing", description: "The quality bar, and how to add an item.", group: "Pages", keywords: "contribute pull request github" },
  { href: "/components", title: "All components", description: "Buttons, text effects, backgrounds, cards, inputs and more.", group: "Pages", keywords: "ui list" },
  { href: "/blocks", title: "All blocks", description: "Page sections: heroes, features, pricing, forms and footers.", group: "Pages", keywords: "sections list" },
  { href: "/templates", title: "All templates", description: "Whole sites made of blocks.", group: "Pages", keywords: "site page list" },
  { href: "/themes", title: "Themes", description: "Pick a colour, greys and corners, then copy the CSS variables.", group: "Pages", keywords: "theme colour color palette dark mode radius css variables" },
  { href: "/motion", title: "Motion", description: "Try the Reveal presets, then see the ease, durations and spring every item shares.", group: "Pages", keywords: "motion animation animate transition ease easing curve cubic-bezier spring duration delay stagger presets reveal entrance reduced motion" },
]

/** Everything ⌘K can find: the docs pages, then every item in catalogue order. */
export const searchEntries: SearchEntry[] = [
  ...pages,
  ...registry.map((entry) => {
    const kind = kinds[entry.kind]
    const category = kind.categories.find((c) => c.id === entry.category)?.title ?? entry.category
    return {
      href: `/${kind.path}/${entry.name}`,
      title: entry.title,
      description: entry.description,
      group: kind.label,
      keywords: [entry.name, category, ...(entry.tags ?? [])].join(" "),
    }
  }),
  ...apps.map((app) => ({
    href: `/templates#${app.name}`,
    title: app.title,
    description: app.description,
    group: kinds.template.label,
    keywords: [app.name, "app project demo", ...app.tags].join(" "),
  })),
]
