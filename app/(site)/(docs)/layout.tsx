import { DocsSidebar, type SidebarFeature, type SidebarSection } from "@/components/site/docs-sidebar"
import { apps } from "@/registry/apps"
import { getEntriesByTitle, kinds, type ItemKind } from "@/registry/catalog"

/** Each list runs from A to Z. */
function sections(): SidebarSection[] {
  const links = (kind: ItemKind) =>
    getEntriesByTitle(kind).map((entry) => ({ href: `/${kinds[kind].path}/${entry.name}`, label: entry.title }))

  return [
    {
      title: "Get started",
      items: [
        { href: "/docs", label: "Introduction" },
        { href: "/templates", label: "All templates" },
        { href: "/components", label: "All components" },
        { href: "/motion", label: "All motion" },
        { href: "/icons", label: "Icons" },
        { href: "/blocks", label: "All blocks" },
        { href: "/themes", label: "Themes" },
        { href: "/scenes", label: "Scenes: photos and heroes" },
        { href: "/docs/motion", label: "How FreeUI moves" },
        { href: "/docs/openui", label: "FreeUI for OpenUI" },
      ],
    },
    {
      title: "Templates",
      featured: true,
      items: [
        ...apps.map((app) => ({ href: `/templates#${app.name}`, label: app.title.split(",")[0]!, badge: "App" })),
        ...links("template"),
      ].toSorted((a, b) => a.label.localeCompare(b.label, "en")),
    },
    { title: "Components", items: links("component") },
    { title: "Motion", items: links("motion") },
    { title: "Blocks", items: links("block") },
  ].filter((section) => section.items.length > 0)
}

/** The first starter app, at the top of the sidebar on every docs page. */
function feature(): SidebarFeature | undefined {
  const app = apps[0]
  if (!app) return undefined
  return {
    href: `/templates#${app.name}`,
    eyebrow: "Starter app",
    title: app.title.split(",")[0]!,
    body: app.pitch,
  }
}

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-7xl gap-12 px-4 sm:px-6">
      <aside className="sticky top-20 hidden h-[calc(100dvh-5rem)] w-56 shrink-0 overflow-y-auto pt-6 pb-10 lg:block">
        <DocsSidebar sections={sections()} feature={feature()} />
      </aside>
      <div className="min-w-0 flex-1 py-10 lg:py-12">{children}</div>
    </div>
  )
}
