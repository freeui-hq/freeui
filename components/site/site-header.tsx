import Link from "next/link"

import { keyButton } from "@/components/site/buttons"
import { LogoMark } from "@/components/site/logo"
import { MainNav } from "@/components/site/main-nav"
import { searchEntries } from "@/components/site/search-index"
import { SiteSearch } from "@/components/site/site-search"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

export function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

export function SiteHeader() {
  return (
    // html:has([data-site-header]) in globals.css gets 7.5rem of scroll padding, 5rem from lg, so
    // anchors and focus land below the header. The header's own links and buttons sit inside that
    // padding but never move, so focusing one must not scroll the page. Their scroll margins move
    // the area the browser brings into view 7.5rem down, past the padding at every width. The
    // search dialog keeps its own.
    <header
      data-site-header
      className="sticky top-3 z-40 mx-3 mt-3 rounded-[28px] bg-card/85 shadow-lift backdrop-blur-xl xl:mx-auto xl:w-full xl:max-w-[1200px] [&_:is(a,button):not(dialog_*)]:-scroll-mt-30 [&_:is(a,button):not(dialog_*)]:scroll-mb-30"
    >
      {/* The whole menu joins this row at 1024px, so the gaps and the search box stay narrow until
          xl. Below lg only the logo and the buttons share it, far apart. */}
      <div className="flex h-14 items-center gap-4 pr-2 pl-5 xl:gap-5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg font-display text-lg font-semibold tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <LogoMark />
          {siteConfig.name}
        </Link>
        <MainNav className="hidden lg:flex" />
        <div className="ml-auto flex items-center gap-1">
          <SiteSearch entries={searchEntries} />
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer"
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <GitHubIcon className="size-4" />
            <span className="sr-only">FreeUI on GitHub</span>
          </a>
          <ThemeToggle />
          <Link href="/components" className={cn(keyButton, "ml-1.5 max-xl:hidden")}>
            Browse all
          </Link>
        </div>
      </div>
      <MainNav className="overflow-x-auto rounded-b-[28px] px-3 pb-2 [scrollbar-width:none] lg:hidden" />
    </header>
  )
}
