import { Host_Grotesk } from "next/font/google"
import Link from "next/link"

import { PageTransition } from "@/registry/freeui/ui/page-transition"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Host_Grotesk({ subsets: ["latin"], preload: false })

const NAME = "North Light"

export const EMAIL = "hello@northlight.example"

const NAVIGATION = [
  { label: "Work", href: "/#work" },
  { label: "Services", href: "/#services" },
  { label: "Studio", href: "/#studio" },
]

const link =
  "rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"

/** Four panes of a window, slanted as their light is on the wall. */
function Mark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className="size-[0.8em]">
      <path d="M5 1.5h4L7.8 7.2h-4zM10.2 1.5h4L13 7.2H9zM3.4 8.8h4l-1.2 5.7h-4zM8.6 8.8h4l-1.2 5.7h-4z" />
    </svg>
  )
}

function Navigation({ label, className }: { label: string; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex gap-6">
        {NAVIGATION.map(({ label, href }) => (
          <li key={href}>
            <Link href={href} className={link}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * What every page shares: the header, the footer and the way one page gives way to the next. They
 * are here rather than in app/layout.tsx so that installing the template leaves your layout alone.
 */
export function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.className} contents`}>
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-baseline gap-x-8 gap-y-3 px-6 pt-6 pb-4">
        <Link
          href="/"
          className={`${link} me-auto inline-flex items-baseline gap-2 text-lg font-medium tracking-[-0.03em] hover:no-underline`}
        >
          <Mark />
          {NAME}
        </Link>
        <Navigation label="Main" className="order-last w-full sm:order-none sm:w-auto" />
        <Link href="/#contact" className={`${link} font-medium`}>
          Start a project
        </Link>
      </header>

      <PageTransition>
        <main>{children}</main>
      </PageTransition>

      <footer className="mx-auto w-full max-w-6xl px-6 pb-8">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t pt-5">
          <p className="text-muted-foreground">© 2026 {NAME}</p>
          <Navigation label="Footer" />
          <a href={`mailto:${EMAIL}`} className={link}>
            {EMAIL}
          </a>
        </div>
      </footer>
    </div>
  )
}
