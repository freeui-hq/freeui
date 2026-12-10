import Link from "next/link"
import { ChevronRight } from "lucide-react"

/** The link at the end of a card's header to the page that holds all of it. */
export function ViewAll({ href, what, label = "View all" }: { href: string; what: string; label?: string }) {
  return (
    <Link
      href={href}
      className="-me-2 inline-flex h-8 items-center gap-0.5 rounded-lg ps-2.5 pe-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {label}
      <span className="sr-only"> {what}</span>
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  )
}
