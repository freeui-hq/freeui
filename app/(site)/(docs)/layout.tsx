import { DocsSidebar, type SidebarSection } from "@/components/site/docs-sidebar"
import { apps } from "@/registry/apps"
import { blockCategories, componentCategories, getEntries } from "@/registry/catalog"

function sections(): SidebarSection[] {
  const components = getEntries("component")
  const blocks = getEntries("block")
  const templates = getEntries("template")
  const order = (ids: readonly { id: string }[]) => (category: string) =>
    ids.findIndex((c) => c.id === category)
  const byComponentCategory = order(componentCategories)
  const byBlockCategory = order(blockCategories)

  return [
    {
      title: "Get started",
      items: [
        { href: "/docs", label: "Introduction" },
        { href: "/components", label: "All components" },
        { href: "/blocks", label: "All blocks" },
        { href: "/templates", label: "All templates" },
        { href: "/themes", label: "Themes" },
        { href: "/motion", label: "Motion" },
      ],
    },
    {
      title: "Templates",
      items: [
        ...templates.map((entry) => ({ href: `/templates/${entry.name}`, label: entry.title })),
        ...apps.map((app) => ({ href: `/templates#${app.name}`, label: app.title.split(",")[0]! })),
      ],
    },
    {
      title: "Components",
      items: [...components]
        .sort((a, b) => byComponentCategory(a.category) - byComponentCategory(b.category))
        .map((entry) => ({ href: `/components/${entry.name}`, label: entry.title })),
    },
    {
      title: "Blocks",
      items: [...blocks]
        .sort((a, b) => byBlockCategory(a.category) - byBlockCategory(b.category))
        .map((entry) => ({ href: `/blocks/${entry.name}`, label: entry.title })),
    },
  ].filter((section) => section.items.length > 0)
}

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-7xl gap-12 px-4 sm:px-6">
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 overflow-y-auto py-10 lg:block">
        <DocsSidebar sections={sections()} />
      </aside>
      <div className="min-w-0 flex-1 py-10 lg:py-12">{children}</div>
    </div>
  )
}
