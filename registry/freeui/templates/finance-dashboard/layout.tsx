"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { DashboardShell, type NavGroup } from "@/registry/freeui/blocks/dashboard-shell"
import { notifications, pendingCount, user } from "@/registry/freeui/templates/finance-dashboard/data"
import { Toaster } from "@/registry/freeui/ui/toast-stack"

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

/** Halcyon's mark: a sun on calm water. */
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
 * The frame for every page under /dashboard: the sidebar, search over the pages, notifications and
 * the account menu, with the page marked from the URL. Add a page by adding its folder and a link
 * to NAV.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // The six pages here are static, so the shell renders in full on the server with the page
  // marked. A page whose address is known only per request, such as a detail page you add under
  // [id], reads the URL while it renders, which Next.js allows only inside Suspense.
  return (
    <React.Suspense>
      <Shell>{children}</Shell>
    </React.Suspense>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <DashboardShell
      brand={{ label: "Halcyon", href: "/dashboard", logo: <Logo /> }}
      nav={NAV}
      current={pathname}
      user={user}
      userMenu={[
        { label: "Profile", href: "/dashboard/settings#profile" },
        { label: "Security", href: "/dashboard/settings#security" },
        { label: "Sign out", href: "/" },
      ]}
      search={{ label: "Search Halcyon" }}
      notifications={notifications}
      onNavigate={(href) => router.push(href)}
      // Charts draw their first series in --chart-1. shadcn's default theme makes it a light grey that
      // barely shows on a white card, so in light mode it is the primary colour here. Dark mode keeps
      // the theme's. Delete this line to use your theme's --chart-1 in both.
      className="[--chart-1:var(--primary)] dark:[--chart-1:inherit]"
      // Blocks link with plain anchors. Send plain clicks on pages of this site through the router
      // too, so the shell stays in place. Search results route themselves.
      onClickCapture={(event) => {
        const link = (event.target as Element).closest("a")
        const href = link?.getAttribute("href")
        if (!link || !href?.startsWith("/") || link.target || link.getAttribute("role") === "option") return
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        router.push(href)
      }}
    >
      {children}
      <Toaster />
    </DashboardShell>
  )
}
