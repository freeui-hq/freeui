"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeftRight,
  ChartNoAxesColumn,
  CreditCard,
  Eye,
  EyeOff,
  Gauge,
  Landmark,
  LayoutGrid,
  Moon,
  PiggyBank,
  Plus,
  ReceiptText,
  Settings,
  MessageCircle,
  Sun,
  TrendingUp,
  CalendarClock,
} from "lucide-react"

import { Amount } from "@/components/app/amount"
import { missed } from "@/components/app/bills/standing"
import { Dialogs } from "@/components/app/dialogs/dialogs"
import { Logo } from "@/components/app/logo"
import { findable } from "@/components/app/search"
import { TabBar } from "@/components/app/tab-bar"
import { toast } from "@/components/app/toast"
import { DashboardShell, type NavGroup, type ShellNotification } from "@/components/dashboard-shell"
import { Button } from "@/components/ui/button"
import type { CommandPaletteItem } from "@/components/ui/command-palette"
import { Toaster } from "@/components/ui/toast-stack"
import { APP_NAME } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { setTheme, toggleTheme, togglePrivate, useDark, usePrivate } from "@/lib/display"
import { notices, type Notice } from "@/lib/finance/attention"
import { late } from "@/lib/finance/bills"
import { keepFocus } from "@/lib/focus"
import { ago, formatDate, formatMoney } from "@/lib/format"
import { accountHref, anchor, route, transactionsPath } from "@/lib/paths"
import { markRead, useAppState, useHadKept, useIsKept } from "@/lib/store"
import { cn } from "@/lib/utils"

const icon = (Icon: React.ComponentType<{ strokeWidth?: number }>) => <Icon strokeWidth={1.75} />

/** The pages in the sidebar. Add one by adding its folder under app/(app) and a line here. */
const nav = (pending: number, overdue: number): NavGroup[] => [
  {
    items: [
      { label: "Overview", href: anchor("/"), icon: icon(LayoutGrid) },
      { label: `Ask ${APP_NAME}`, href: anchor("/assistant"), icon: icon(MessageCircle) },
    ],
  },
  {
    label: "Money",
    items: [
      {
        label: "Transactions",
        href: anchor("/transactions"),
        icon: icon(ReceiptText),
        ...(pending ? { badge: String(pending) } : {}),
      },
      { label: "Accounts", href: anchor("/accounts"), icon: icon(Landmark) },
      { label: "Cards", href: anchor("/cards"), icon: icon(CreditCard) },
    ],
  },
  {
    label: "Plan",
    items: [
      { label: "Budgets", href: anchor("/budgets"), icon: icon(Gauge) },
      { label: "Bills", href: anchor("/bills"), icon: icon(CalendarClock), ...(overdue ? { badge: String(overdue) } : {}) },
      { label: "Goals", href: anchor("/goals"), icon: icon(PiggyBank) },
    ],
  },
  {
    label: "Grow",
    items: [
      { label: "Investments", href: anchor("/investments"), icon: icon(TrendingUp) },
      { label: "Reports", href: anchor("/reports"), icon: icon(ChartNoAxesColumn) },
    ],
  },
  { items: [{ label: "Settings", href: anchor("/settings"), icon: icon(Settings) }] },
]

/** The page in the sidebar that an address belongs to: /accounts/savings is under Accounts. */
const sectionOf = (pathname: string) => `/${pathname.split("/")[1] ?? ""}`

function notification(notice: Notice, today: string): Omit<ShellNotification, "id" | "unread"> {
  switch (notice.kind) {
    case "failed":
      return {
        title: missed(notice.bill),
        description: (
          <>
            {notice.frozenCard ? `Your ${notice.frozenCard.kind} card is frozen, so ` : ""}
            <Amount>{formatMoney(notice.bill.amount)}</Amount> is overdue.
          </>
        ),
        time: ago(notice.date, today),
        href: anchor("/bills"),
      }
    case "over-budget":
      return {
        title: `${notice.category} went over budget in ${formatDate(notice.month, "month")}`,
        description: (
          <>
            <Amount>
              {formatMoney(notice.spent)} of {formatMoney(notice.limit)}
            </Amount>{" "}
            spent.
          </>
        ),
        time: ago(notice.date, today),
        href: anchor(`/budgets?month=${notice.month}`),
      }
    case "paid":
      return {
        title: `Your pay from ${notice.from} arrived`,
        description: (
          <>
            <Amount>{formatMoney(notice.amount)}</Amount> is in {notice.account}.
          </>
        ),
        time: ago(notice.date, today),
        href: anchor(transactionsPath({ category: "Income" })),
      }
  }
}

function BarButton({
  label,
  onClick,
  className,
  children,
}: {
  label: string
  onClick: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4",
        className
      )}
    >
      {children}
    </button>
  )
}

/** What the top bar holds besides search and the bell. */
function BarActions() {
  const dark = useDark()
  const hidden = usePrivate()
  return (
    <>
      <Button size="lg" className="max-sm:hidden" onClick={() => openDialog({ kind: "transaction" })}>
        <Plus data-icon="inline-start" /> Add
      </Button>
      <BarButton label={hidden ? "Show amounts" : "Hide amounts"} onClick={togglePrivate}>
        {hidden ? <EyeOff aria-hidden strokeWidth={1.75} /> : <Eye aria-hidden strokeWidth={1.75} />}
      </BarButton>
      {/* On the narrowest phones it would squeeze the name beside it. Settings and search have it too. */}
      <BarButton label={dark ? "Switch to light" : "Switch to dark"} onClick={toggleTheme} className="max-[25rem]:hidden">
        {dark ? <Moon aria-hidden strokeWidth={1.75} /> : <Sun aria-hidden strokeWidth={1.75} />}
      </BarButton>
    </>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const state = useAppState()
  const hadKept = useHadKept()
  const isKept = useIsKept()

  React.useEffect(() => {
    const page = document.getElementById("main-content")
    return page ? keepFocus(page) : undefined
  }, [pathname])

  React.useEffect(() => {
    if (isKept) return
    toast("This browser is not keeping your changes", {
      type: "error",
      description: "It has no room for them, or its storage is turned off. Download everything in Settings before you go.",
    })
  }, [isKept])

  const pending = state.transactions.filter((t) => t.status === "pending").length
  const overdue = late(state).length

  const notifications = notices(state).map(
    (notice): ShellNotification => ({ id: notice.id, unread: !state.read.includes(notice.id), ...notification(notice, state.today) })
  )

  const commands: CommandPaletteItem[] = [
    { label: "Add a transaction", group: "Do", icon: icon(Plus), keywords: "new expense income spend", onSelect: () => openDialog({ kind: "transaction" }) },
    { label: "Move money", group: "Do", icon: icon(ArrowLeftRight), keywords: "transfer pay card savings", onSelect: () => openDialog({ kind: "transfer" }) },
    { label: "Add an account", group: "Do", icon: icon(Landmark), keywords: "new bank card savings investments", onSelect: () => openDialog({ kind: "account" }) },
    { label: "Add a bill", group: "Do", icon: icon(CalendarClock), keywords: "new subscription pay salary rent monthly", onSelect: () => openDialog({ kind: "bill", bill: "bill" }) },
    { label: "Hide or show amounts", group: "Do", icon: icon(Eye), keywords: "private blur", onSelect: togglePrivate },
    { label: "Light theme", group: "Do", icon: icon(Sun), keywords: "appearance colour mode", onSelect: () => setTheme("light") },
    { label: "Dark theme", group: "Do", icon: icon(Moon), keywords: "appearance colour mode night", onSelect: () => setTheme("dark") },
    ...state.accounts.map((account) => ({
      label: account.name,
      group: "Accounts",
      href: anchor(accountHref(account.id)),
      icon: icon(Landmark),
      keywords: `${account.kind} ${account.last4 ?? ""}`,
    })),
    ...findable(state),
    ...state.securities.map((security) => ({
      label: security.name,
      description: security.symbol,
      group: "Investments",
      href: anchor(`/investments/${security.symbol.toLowerCase()}`),
      icon: icon(TrendingUp),
      keywords: security.symbol,
    })),
  ]

  return (
    <DashboardShell
      brand={{ label: APP_NAME, href: anchor("/"), logo: <Logo /> }}
      nav={nav(pending, overdue)}
      current={anchor(sectionOf(pathname))}
      user={state.profile}
      userMenu={[
        { label: "Settings", href: anchor("/settings") },
        { label: "Sign out", href: anchor("/sign-in") },
      ]}
      search={{ label: `Search ${APP_NAME}`, items: commands }}
      notifications={notifications}
      // Seen once the list has been open, and still marked new while it is.
      onNotificationsOpenChange={(open) => {
        const unread = notifications.filter((each) => each.unread).map((each) => each.id)
        if (!open && unread.length) markRead(unread)
      }}
      actions={<BarActions />}
      onNavigate={(href) => router.push(route(href))}
      // FreeUI's blocks link with plain anchors. A plain click on one that leads to a page of this
      // app goes through the router too, so the shell stays in place.
      onClick={(event) => {
        const link = (event.target as Element).closest("a")
        const href = link?.getAttribute("href")
        if (event.defaultPrevented || !link || !href?.startsWith("/") || link.target || link.hasAttribute("download")) return
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        router.push(route(href))
      }}
    >
      {/* Drawn anew with the changes this browser kept, or the figures would roll there from the loaded ones. */}
      <React.Fragment key={hadKept ? "kept" : "loaded"}>{children}</React.Fragment>
      {/* Room at the end of the page for the tab bar, which floats over it on phones. */}
      <div aria-hidden className="h-(--tab-bar) print:hidden" />
      <TabBar current={sectionOf(pathname)} />
      <Dialogs />
      {/* Under a dialog, whose buttons it would cover on a phone. */}
      <Toaster className="z-40 max-sm:bottom-[calc(var(--tab-bar)+0.75rem)]" />
    </DashboardShell>
  )
}
