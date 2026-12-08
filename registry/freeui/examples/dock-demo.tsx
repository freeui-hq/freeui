import type { ReactNode } from "react"

import { Dock, DockItem } from "@/registry/freeui/ui/dock"

const ITEMS = [
  {
    label: "Home",
    href: "#home",
    icon: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-5.5H9V20H5a1 1 0 0 1-1-1z" />,
  },
  {
    label: "Launches",
    href: "#launches",
    icon: (
      <>
        <path d="M12 3.5c2.5 1.8 4 4.7 4 8.3v4.7H8v-4.7c0-3.6 1.5-6.5 4-8.3z" />
        <path d="M8 12.5 5.5 15v3L8 16.5m8-4 2.5 2.5v3L16 16.5M10.5 19.5c.3.9.8 1.5 1.5 2 .7-.5 1.2-1.1 1.5-2" />
        <circle cx="12" cy="10" r="1.5" />
      </>
    ),
  },
  {
    label: "Calendar",
    href: "#calendar",
    icon: (
      <>
        <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
        <path d="M4 10h16M8.5 3.5v4m7-4v4" />
      </>
    ),
  },
  {
    label: "Inbox",
    href: "#inbox",
    icon: (
      <>
        <path d="M4 13.5 6.5 5.5h11l2.5 8V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z" />
        <path d="M4 13.5h4.5l1.5 2.5h4l1.5-2.5H20" />
      </>
    ),
  },
  {
    label: "Analytics",
    href: "#analytics",
    icon: <path d="M4.5 4.5v15h15M8 15l3.5-4 3 2.5 4.5-6" />,
  },
  {
    label: "Settings",
    href: "#settings",
    icon: (
      <>
        <path d="M4 8h9m4 0h3M4 16h3m4 0h9" />
        <circle cx="15" cy="8" r="2" />
        <circle cx="9" cy="16" r="2" />
      </>
    ),
  },
]

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

export default function DockDemo() {
  return (
    <Dock>
      {ITEMS.map((item) => (
        <DockItem
          key={item.label}
          label={item.label}
          href={item.href}
          active={item.label === "Launches"}
        >
          <Icon>{item.icon}</Icon>
        </DockItem>
      ))}
    </Dock>
  )
}
