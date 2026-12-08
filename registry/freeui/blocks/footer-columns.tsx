export type FooterLink = { label: string; href: string }
export type FooterColumn = { title: string; links: FooterLink[] }

export interface FooterColumnsProps {
  brand?: string
  tagline?: string
  columns?: FooterColumn[]
  legal?: string
}

const COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Checklists", href: "#" },
      { label: "Timeline", href: "#" },
      { label: "Launch pages", href: "#" },
      { label: "Pricing", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Customers", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "#" },
      { label: "Changelog", href: "#" },
      { label: "Launch guide", href: "#" },
      { label: "Status", href: "#" },
    ],
  },
]

/**
 * A footer with a brand column, three link columns and a legal line.
 */
export function FooterColumns({
  brand = "Kite",
  tagline = "The calm way to plan product launches.",
  columns = COLUMNS,
  legal = `© ${new Date().getFullYear()} Kite Labs. All rights reserved.`,
}: FooterColumnsProps) {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3">
          <a href="#" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-primary">
              <path d="M12 2 21 11 12 22 3 11 12 2Z" />
            </svg>
            {brand}
          </a>
          <p className="max-w-xs text-sm text-muted-foreground">{tagline}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3 text-sm">
            <p className="font-medium">{column.title}</p>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{legal}</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors hover:text-foreground">Privacy</a>
            <a href="#" className="transition-colors hover:text-foreground">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
