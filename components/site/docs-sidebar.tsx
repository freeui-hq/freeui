"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export type SidebarSection = {
  title: string
  /** A featured section has its title in the primary colour, so it stands out from the long lists. */
  featured?: boolean
  items: { href: string; label: string; badge?: string }[]
}

export type SidebarFeature = { href: string; eyebrow: string; title: string; body: string }

export function DocsSidebar({ sections, feature }: { sections: SidebarSection[]; feature?: SidebarFeature }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Documentation" className="flex flex-col gap-8 text-sm">
      {feature ? (
        <Link
          href={feature.href}
          className="flex flex-col gap-1 rounded-xl border border-primary/25 bg-primary/5 p-3 transition-colors outline-none hover:bg-primary/10 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="text-xs font-medium text-primary">{feature.eyebrow}</span>
          <span className="font-medium text-foreground">{feature.title}</span>
          <span className="text-xs leading-5 text-muted-foreground">{feature.body}</span>
        </Link>
      ) : null}
      {sections.map((section) => (
        <div key={section.title} className="flex flex-col gap-1">
          <p className={cn("px-3 pb-1 font-medium", section.featured && "text-primary")}>{section.title}</p>
          {section.items.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  active
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
                {item.badge ? (
                  <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-px text-xs font-medium text-primary">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
