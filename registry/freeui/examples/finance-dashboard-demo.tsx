"use client"

import * as React from "react"

import { DashboardShell, type NavGroup } from "@/registry/freeui/blocks/dashboard-shell"
import Accounts from "@/registry/freeui/templates/finance-dashboard/accounts"
import Budgets from "@/registry/freeui/templates/finance-dashboard/budgets"
import { notifications, pendingCount, user } from "@/registry/freeui/templates/finance-dashboard/data"
import Investments from "@/registry/freeui/templates/finance-dashboard/investments"
import NotFound from "@/registry/freeui/templates/finance-dashboard/not-found"
import Overview from "@/registry/freeui/templates/finance-dashboard/page"
import Settings from "@/registry/freeui/templates/finance-dashboard/settings"
import Transactions from "@/registry/freeui/templates/finance-dashboard/transactions"
import { Toaster } from "@/registry/freeui/ui/toast-stack"

// The template's pages, shown in one frame. In an app, the layout reads the URL instead.
const PAGES: Record<string, React.ComponentType> = {
  "/dashboard": Overview,
  "/dashboard/transactions": Transactions,
  "/dashboard/accounts": Accounts,
  "/dashboard/investments": Investments,
  "/dashboard/budgets": Budgets,
  "/dashboard/settings": Settings,
}

function Glyph({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

// The same links and mark as the template's layout.
const NAV: NavGroup[] = [
  {
    label: "Money",
    items: [
      {
        label: "Overview",
        href: "/dashboard",
        icon: (
          <Glyph>
            <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" />
            <rect x="9" y="2.5" width="4.5" height="4.5" rx="1" />
            <rect x="2.5" y="9" width="4.5" height="4.5" rx="1" />
            <rect x="9" y="9" width="4.5" height="4.5" rx="1" />
          </Glyph>
        ),
      },
      {
        label: "Transactions",
        href: "/dashboard/transactions",
        ...(pendingCount ? { badge: String(pendingCount) } : {}),
        icon: (
          <Glyph>
            <path d="M2.5 5h10.5M10.5 2.5 13 5l-2.5 2.5M13.5 11H3M5.5 8.5 3 11l2.5 2.5" />
          </Glyph>
        ),
      },
      {
        label: "Accounts",
        href: "/dashboard/accounts",
        icon: (
          <Glyph>
            <path d="M2 6.25 8 2.75l6 3.5M3.75 7v4.5M6.5 7v4.5M9.5 7v4.5M12.25 7v4.5M2 13.25h12" />
          </Glyph>
        ),
      },
    ],
  },
  {
    label: "Planning",
    items: [
      {
        label: "Investments",
        href: "/dashboard/investments",
        icon: (
          <Glyph>
            <path d="m2.5 11.5 3.5-3.5 2.5 2.5 5-5M10 5.5h3.5V9" />
          </Glyph>
        ),
      },
      {
        label: "Budgets",
        href: "/dashboard/budgets",
        icon: (
          <Glyph>
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 2.5V8h5.5" />
          </Glyph>
        ),
      },
    ],
  },
  {
    items: [
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: (
          <Glyph>
            <path d="M2.5 5h5M11.5 5h2M2.5 11h2M8.5 11h5" />
            <circle cx="9.5" cy="5" r="1.75" />
            <circle cx="6.5" cy="11" r="1.75" />
          </Glyph>
        ),
      },
    ],
  },
]

function Logo() {
  return (
    <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-5">
        <path d="M4.25 9.25a3.75 3.75 0 0 1 7.5 0Z" fill="currentColor" />
        <path
          d="M2 12.25c1.5 0 1.5-1.25 3-1.25s1.5 1.25 3 1.25 1.5-1.25 3-1.25 1.5 1.25 3 1.25"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/**
 * The whole app in one preview. Links, search and notifications switch the page in place through
 * onNavigate, as the router does in an app, and a link with a #, such as the account menu's
 * Security, scrolls to that section. Links that leave the dashboard, such as Sign out, stay put. An
 * address with no page here shows the not-found page, which in an app shows when a page calls
 * notFound().
 */
export default function FinanceDashboardDemo() {
  const [path, setPath] = React.useState("/dashboard")
  // The section a link names with a #. An object, so choosing the same link again scrolls again.
  const [section, setSection] = React.useState<{ id: string } | null>(null)
  const Page = PAGES[path] ?? NotFound

  function open(href: string) {
    const [next = "", id] = href.split("#")
    if (next !== "/dashboard" && !next.startsWith("/dashboard/")) return
    setPath(next)
    setSection(id ? { id } : null)
    window.scrollTo(0, 0)
  }

  // The section is on the page only once the page has rendered.
  React.useEffect(() => {
    if (!section) return
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    document.getElementById(section.id)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" })
  }, [section])

  return (
    <DashboardShell
      brand={{ label: "Halcyon", href: "/dashboard", logo: <Logo /> }}
      nav={NAV}
      current={path}
      user={user}
      userMenu={[
        { label: "Profile", href: "/dashboard/settings#profile" },
        { label: "Security", href: "/dashboard/settings#security" },
        { label: "Sign out", href: "/" },
      ]}
      search={{ label: "Search Halcyon" }}
      notifications={notifications}
      onNavigate={open}
      // The first chart series in the primary colour in light mode, as in the template's layout.
      className="[--chart-1:var(--primary)] dark:[--chart-1:inherit]"
      // Links in the pages switch the page here too, instead of leaving the preview.
      onClickCapture={(event) => {
        const link = (event.target as Element).closest("a")
        const href = link?.getAttribute("href")
        if (!link || !href?.startsWith("/") || link.getAttribute("role") === "option") return
        event.preventDefault()
        open(href)
      }}
    >
      <Page />
      <Toaster />
    </DashboardShell>
  )
}
