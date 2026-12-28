"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { DashboardShell, type NavGroup, type ShellNotification } from "@/registry/freeui/blocks/dashboard-shell"
import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"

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
        href: "#overview",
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
        href: "#transactions",
        badge: "3",
        icon: (
          <Glyph>
            <path d="M2.5 5h10.5M10.5 2.5 13 5l-2.5 2.5M13.5 11H3M5.5 8.5 3 11l2.5 2.5" />
          </Glyph>
        ),
      },
      {
        label: "Accounts",
        href: "#accounts",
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
        href: "#investments",
        icon: (
          <Glyph>
            <path d="m2.5 11.5 3.5-3.5 2.5 2.5 5-5M10 5.5h3.5V9" />
          </Glyph>
        ),
      },
      {
        label: "Budgets",
        href: "#budgets",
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
        href: "#settings",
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

const PAGES = NAV.flatMap((group) => group.items)

const NOTIFICATIONS: ShellNotification[] = [
  {
    id: "paycheck",
    title: "Paycheck from Fernhill arrived",
    description: "$4,250.00 is in Everyday checking.",
    time: "2h ago",
    href: "#transactions",
    unread: true,
  },
  {
    id: "dining",
    title: "Dining is at 90% of its budget",
    description: "$405 of $450 spent this month.",
    time: "Yesterday",
    href: "#budgets",
    unread: true,
  },
  {
    id: "card",
    title: "Card payment due Friday",
    description: "Halcyon card ending 4821.",
    time: "Mon",
    href: "#accounts",
  },
]

function Logo() {
  return (
    <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4.5">
        <path
          d="M4 2.5v11M12 2.5v11M4 10l8-4"
          stroke="currentColor"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

const SPACES = [
  { name: "Personal", detail: "Only you" },
  { name: "Household", detail: "You and Jonas" },
]

/** Whose money it is, over the links: what navHeader is for. Collapsed, only the letter is left. */
function SpaceSwitcher({ collapsed }: { collapsed: boolean }) {
  const [space, setSpace] = React.useState(SPACES[0]!)
  return (
    <AnimatedPopover
      label="Whose money"
      side={collapsed ? "right" : "bottom"}
      className="w-56 p-1.5"
      trigger={
        <button
          type="button"
          className="flex h-9 w-full items-center gap-2.5 rounded-lg px-1.5 text-start text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-md border bg-background text-xs">
            {space.name.charAt(0)}
          </span>
          <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{space.name}</span>
          {collapsed ? null : (
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0 text-muted-foreground">
              <path
                d="m5 6 3-3 3 3M5 10l3 3 3-3"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      }
    >
      {(close) =>
        SPACES.map((each) => (
          <button
            key={each.name}
            type="button"
            aria-pressed={each === space}
            onClick={() => {
              setSpace(each)
              close()
            }}
            className="flex w-full flex-col rounded-lg px-2.5 py-2 text-start transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
          >
            <span className="font-medium">{each.name}</span>
            <span className="text-xs text-muted-foreground">{each.detail}</span>
          </button>
        ))
      }
    </AnimatedPopover>
  )
}

/** A placeholder card: a title over muted bars where the real content goes. */
function Card({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30", className)}>
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <div aria-hidden className="mt-4">
        {children}
      </div>
    </section>
  )
}

const bar = "rounded-full bg-muted"

/**
 * The shell around a placeholder overview. The links move between pages through onNavigate, the
 * way a router would, so the sidebar, search and notifications all change the page shown.
 */
export default function DashboardShellDemo() {
  const [current, setCurrent] = React.useState("#overview")
  const page = PAGES.find((item) => item.href === current) ?? PAGES[0]!

  return (
    <DashboardShell
      brand={{ label: "Halcyon", href: "#overview", logo: <Logo /> }}
      nav={NAV}
      navHeader={(collapsed) => <SpaceSwitcher collapsed={collapsed} />}
      current={current}
      user={{ name: "Amara Mensah", email: "amara@example.com", image: "/images/people/amara-mensah.webp" }}
      userMenu={[
        { label: "Profile", href: "#profile" },
        { label: "Security", href: "#security" },
        { label: "Sign out", href: "#sign-out" },
      ]}
      search={{ label: "Search Halcyon" }}
      notifications={NOTIFICATIONS}
      actions={
        <button
          type="button"
          className="hidden h-9 items-center gap-1.5 rounded-lg bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-3 text-sm font-medium text-primary-foreground  transition-opacity outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:inline-flex"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
            <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
          </svg>
          Move money
        </button>
      }
      onNavigate={(href) => {
        if (PAGES.some((item) => item.href === href)) setCurrent(href)
      }}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{page.label}</h1>
        <p className="text-sm text-muted-foreground">Welcome back, Amara. Your pages render here.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Net worth", "Cash", "Investments", "Spent this month"].map((title) => (
          <Card key={title} title={title}>
            <div className={cn(bar, "h-6 w-28")} />
            <div className={cn(bar, "mt-3 h-2.5 w-20")} />
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="Net worth over time" className="xl:col-span-2">
          <div className="h-56 rounded-xl bg-muted/60" />
        </Card>
        <Card title="Budgets">
          <div className="flex flex-col gap-5">
            {["w-3/4", "w-1/2", "w-5/6", "w-1/3"].map((width) => (
              <div key={width} className="flex flex-col gap-2">
                <div className={cn(bar, "h-2.5 w-24")} />
                <div className={cn(bar, "h-2 w-full")}>
                  <div className={cn("h-full rounded-full bg-muted-foreground/30", width)} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Recent transactions" className="mt-4">
        <div className="flex flex-col divide-y">
          {["w-40", "w-32", "w-48", "w-36", "w-28"].map((width) => (
            <div key={width} className="flex items-center gap-3 py-3">
              <div className="size-9 shrink-0 rounded-full bg-muted" />
              <div className="flex flex-1 flex-col gap-2">
                <div className={cn(bar, "h-2.5", width)} />
                <div className={cn(bar, "h-2 w-20")} />
              </div>
              <div className={cn(bar, "h-2.5 w-16")} />
            </div>
          ))}
        </div>
      </Card>
    </DashboardShell>
  )
}
