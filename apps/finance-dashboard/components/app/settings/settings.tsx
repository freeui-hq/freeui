"use client"

import * as React from "react"
import { ArrowUpRight, Monitor, Moon, Sun } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { toast } from "@/components/app/toast"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { APP_NAME } from "@/lib/config"
import { setTheme, togglePrivate, usePrivate, useTheme, type Theme } from "@/lib/display"
import type { Preferences } from "@/lib/finance/types"
import { formatWhole } from "@/lib/format"
import { updatePreferences, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

import { DataSection } from "./data-section"
import { ProfileSection } from "./profile-section"
import { SecuritySection } from "./security-section"
import { Setting, SwitchSetting } from "./setting"
import { useSection } from "./use-section"

const SECTIONS = [
  { id: "profile", title: "Profile", content: <ProfileSection /> },
  { id: "appearance", title: "Appearance", content: <AppearanceSection /> },
  { id: "alerts", title: "Alerts", content: <AlertsSection /> },
  { id: "security", title: "Security", content: <SecuritySection /> },
  { id: "data", title: "Your data", content: <DataSection /> },
  // For whoever makes the app, while they are making it.
  ...(process.env.NODE_ENV === "development" ? [{ id: "template", title: "Make it yours", content: <TemplateSection /> }] : []),
]
const IDS = SECTIONS.map(({ id }) => id)

/** Everything that can be set, a card for each part of it, with a list of them alongside where there is room. */
export function Settings() {
  const { current, choose } = useSection(IDS)
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title="Settings" description="You, how things look, and how you sign in." />
      <div className="grid items-start gap-x-10 @3xl:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label="Settings" className="sticky top-20 -ms-2.5 hidden @3xl:block">
          <ul className="flex flex-col gap-0.5">
            {SECTIONS.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={id === current ? "location" : undefined}
                  onClick={() => choose(id)}
                  className={cn(
                    "flex h-8 items-center rounded-lg px-2.5 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:h-11",
                    id === current ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex max-w-2xl min-w-0 flex-col gap-4">
          {SECTIONS.map(({ id, title, content }) => (
            <Panel key={id} id={id} title={title}>
              <div className="flex flex-col gap-4">{content}</div>
            </Panel>
          ))}
        </div>
      </div>
    </div>
  )
}

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

function AppearanceSection() {
  const theme = useTheme()
  const hidden = usePrivate()
  return (
    <>
      <Setting label="Theme" description="System follows your device, day and night.">
        <SegmentedControl
          aria-label="Theme"
          options={THEMES.map(({ value, label, icon: Icon }) => ({
            value,
            label: (
              <span className="flex items-center gap-1.5">
                <Icon aria-hidden strokeWidth={1.75} className="size-3.5" />
                {label}
              </span>
            ),
          }))}
          value={theme}
          onValueChange={(value) => setTheme(value as Theme)}
        />
      </Setting>
      <SwitchSetting
        label="Hide amounts"
        description="Blurs every figure, for when someone can see your screen. The eye in the top bar does the same."
        checked={hidden}
        onCheckedChange={togglePrivate}
      />
    </>
  )
}

const ALERTS: { id: keyof Preferences["alerts"]; label: string; description: string; called: string }[] = [
  {
    id: "large",
    label: "Large transactions",
    description: `Anything over ${formatWhole(500)}, on any account.`,
    called: "Large transaction alerts are",
  },
  {
    id: "bills",
    label: "Bills",
    description: "Three days before one is due, and when one cannot be paid.",
    called: "Bill alerts are",
  },
  {
    id: "budgets",
    label: "Budgets",
    description: "When a category has used 80% of its limit.",
    called: "Budget alerts are",
  },
  { id: "weekly", label: "Weekly summary", description: "By email, on Monday morning.", called: "The weekly summary is" },
]

function AlertsSection() {
  const { alerts } = useStore("preferences")
  return ALERTS.map(({ id, label, description, called }) => (
    <SwitchSetting
      key={id}
      label={label}
      description={description}
      checked={alerts[id]}
      onCheckedChange={(on) => {
        updatePreferences({ alerts: { ...alerts, [id]: on } })
        toast(`${called} ${on ? "on" : "off"}`, { type: "success" })
      }}
    />
  ))
}

const README = "https://github.com/freeui-hq/freeui/blob/main/apps/finance-dashboard/README.md"

/** Where the template ends. Only `pnpm dev` shows it. */
function TemplateSection() {
  const links = [
    { label: "Connect your own data", href: `${README}#connect-your-own-data` },
    { label: "Change the name, the look and the pages", href: `${README}#make-it-yours` },
    { label: "Put it online", href: `${README}#put-it-online` },
  ]
  return (
    <>
      <p className="text-sm text-pretty text-muted-foreground">
        {APP_NAME} is a template. The pages, the charts and the arithmetic are done, and yours. The money in it is made
        up, the sign-in lets anyone in, and the alerts are never sent: those are where your own work begins. This shows
        while you work on it, and not in what you put online.
      </p>
      <ul className="-mx-2 -mb-2 flex flex-col">
        {links.map(({ label, href }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm font-medium transition-colors pointer-coarse:py-3 outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {label}
              <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
