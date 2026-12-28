import { apps } from "@/registry/apps"
import { kinds, registry } from "@/registry/catalog"
import { iconCategories, iconItemName, icons } from "@/registry/icons"

export type SearchEntry = {
  href: string
  title: string
  description: string
  group: "Pages" | "Icons" | (typeof kinds)[keyof typeof kinds]["label"]
  /** Words that should match but are not shown: install name, category, tags. */
  keywords: string
}

const pages: SearchEntry[] = [
  { href: "/docs", title: "Getting started", description: "What FreeUI is and how items install.", group: "Pages", keywords: "docs introduction how it works" },
  { href: "/docs#install", title: "Install", description: "Add any item to your app with the shadcn CLI.", group: "Pages", keywords: "npx shadcn add cli setup" },
  { href: "/docs#recipes", title: "Page recipes", description: "Which blocks make a whole page, in order, with one install command.", group: "Pages", keywords: "recipe page layout sections order landing pricing about contact blog" },
  { href: "/docs#ai", title: "Use with AI agents", description: "llms.txt, the shadcn MCP server and copy-ready prompts.", group: "Pages", keywords: "mcp llms prompt cursor claude agent skill" },
  { href: "/docs#contributing", title: "Contributing", description: "The quality bar, and how to add an item.", group: "Pages", keywords: "contribute pull request github" },
  { href: "/components", title: "All components", description: "Buttons, cards, inputs, overlays, charts and AI.", group: "Pages", keywords: "ui list" },
  { href: "/motion", title: "All motion", description: "Scroll effects, moving text, pointer effects, transitions, loops and backgrounds.", group: "Pages", keywords: "motion animation animate scroll parallax text effects backgrounds loops gestures list" },
  { href: "/icons", title: "Icons", description: "Animated icons: Lucide's shapes, each with its own motion.", group: "Pages", keywords: "icon icons lucide svg animated hover" },
  { href: "/blocks", title: "All blocks", description: "Page sections: heroes, features, pricing, forms and footers.", group: "Pages", keywords: "sections list" },
  { href: "/templates", title: "All templates", description: "Starter apps, and whole sites made of blocks.", group: "Pages", keywords: "site page list starter app project" },
  { href: "/scenes", title: "Scenes", description: "Sets of AI-generated photos, free under CC0, in very different styles, with the prompts that made them. Works with any stack.", group: "Pages", keywords: "photos images pictures background stock cc0 free restaurant hotel real estate shop saas wellness night" },
  { href: "/scenes/hero-builder", title: "Hero Builder", description: "Compose a first screen from a photo, words, type and colour, then copy it as HTML, React, Vue, Svelte or a prompt.", group: "Pages", keywords: "hero builder landing first screen generator html react vue svelte css" },
  { href: "/themes", title: "Themes", description: "Pick a colour, greys, corners and typefaces, then copy the CSS variables and the next/font code.", group: "Pages", keywords: "theme colour color palette dark mode radius css variables font typeface next/font" },
  { href: "/docs/motion", title: "How FreeUI moves", description: "Try the Reveal presets, then see the ease, durations and spring every item shares.", group: "Pages", keywords: "motion animation animate transition ease easing curve cubic-bezier spring duration delay stagger presets reveal entrance reduced motion" },
  { href: "/docs/openui", title: "FreeUI for OpenUI", description: "Let a language model answer with charts, tables, forms and approvals, drawn as they stream.", group: "Pages", keywords: "openui thesys generative ui genui llm model ai chat streaming answer chart form" },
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
    keywords: [app.name, "starter app project demo", ...app.tags].join(" "),
  })),
  ...icons.map((icon) => ({
    href: `/icons#${icon.name}`,
    title: `${icon.title} Icon`,
    description: icon.motion,
    group: "Icons" as const,
    keywords: [iconItemName(icon), icon.lucide, iconCategories.find((c) => c.id === icon.category)?.title ?? "", ...(icon.tags ?? [])].join(" "),
  })),
]
