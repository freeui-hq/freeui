"use client"

import * as React from "react"

import {
  CommandPalette,
  CommandPaletteTrigger,
  type CommandPaletteItem,
} from "@/registry/freeui/ui/command-palette"

function Icon({ d }: { d: string }) {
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
      <path d={d} />
    </svg>
  )
}

const PAGES: CommandPaletteItem[] = [
  {
    label: "Launches",
    href: "#launches",
    description: "Every launch and where it stands",
    keywords: "releases ship roadmap",
    icon: <Icon d="M13.5 2.5 6.75 9.25M13.5 2.5l-4.25 11-2.5-4.25L2.5 6.75l11-4.25Z" />,
  },
  {
    label: "Calendar",
    href: "#calendar",
    description: "Launch dates for the quarter",
    keywords: "schedule dates timeline",
    icon: (
      <Icon d="M4.5 3.5h7A1.5 1.5 0 0 1 13 5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 12V5a1.5 1.5 0 0 1 1.5-1.5ZM3 7h10M5.75 2v3m4.5-3v3" />
    ),
  },
  {
    label: "Inbox",
    href: "#inbox",
    description: "Replies and mentions from your team",
    keywords: "messages notifications mentions",
    shortcut: "G I",
    icon: (
      <Icon d="M2.5 9.5h3l1 1.5h3l1-1.5h3M2.5 9.5 4.25 4h7.5l1.75 5.5V12a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 12V9.5Z" />
    ),
  },
  {
    label: "Settings",
    href: "#settings",
    description: "Workspace, members and billing",
    keywords: "preferences account theme",
    icon: (
      <Icon d="M2.5 5h5.5m3.75 0h1.75M2.5 11h1.75M8 11h5.5M10 3.25a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5Zm-4 6a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5Z" />
    ),
  },
].map((page) => ({ ...page, group: "Pages" }))

export default function CommandPaletteDemo() {
  const [status, setStatus] = React.useState("Pick a page or an action.")
  const [theme, setTheme] = React.useState<"light" | "dark">("light")

  // Page items are plain links. The palette navigates, and the new hash says where it went.
  React.useEffect(() => {
    function onHashChange() {
      const page = PAGES.find((item) => item.href === window.location.hash)
      if (page) setStatus(`Opened ${page.label}`)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  const actions: CommandPaletteItem[] = [
    {
      label: "New launch",
      group: "Actions",
      description: "Start a draft from a template",
      keywords: "create add draft",
      shortcut: "N",
      icon: <Icon d="M8 3.5v9M3.5 8h9" />,
      onSelect: () => setStatus("Started a new launch draft"),
    },
    {
      label: "Invite a teammate",
      group: "Actions",
      description: "Send a link to join the workspace",
      keywords: "add member people",
      icon: (
        <Icon d="M6.5 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 13.5C2.5 11.25 4.25 10 6.5 10s4 1.25 4.5 3.5M12.75 5v4m-2-2h4" />
      ),
      onSelect: () => setStatus("Started an invite for a teammate"),
    },
    {
      label: "Switch theme",
      group: "Actions",
      description: theme === "light" ? "Use the dark theme" : "Use the light theme",
      keywords: "dark light appearance mode",
      icon: <Icon d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.25 4.25 0 0 0 6.5 6.5Z" />,
      onSelect: () => {
        const next = theme === "light" ? "dark" : "light"
        setTheme(next)
        setStatus(`Switched Kite to the ${next} theme`)
      },
    },
  ]

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <CommandPalette items={[...PAGES, ...actions]} placeholder="Search Kite or run a command…">
        <div className="bg-background flex w-full items-center gap-3 rounded-full border py-1.5 pr-1.5 pl-4 shadow-xs">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <svg viewBox="0 0 16 16" aria-hidden className="text-primary size-4">
              <path d="M8 1 13 6.5 8 15 3 6.5 8 1Z" fill="currentColor" />
            </svg>
            Kite
          </span>
          <CommandPaletteTrigger label="Search Kite" className="ml-auto w-full max-w-60" />
        </div>
      </CommandPalette>
      <p role="status" className="text-muted-foreground text-sm">
        {status}
      </p>
    </div>
  )
}
