/**
 * FreeUI icons: Lucide's shapes (https://lucide.dev), each with its own motion. Every icon is a
 * registry item of its own, `<name>-icon`, written to components/ui/<name>-icon.tsx with the shared
 * shell, animated-icon. The source is registry/freeui/icons/<name>-icon.tsx.
 *
 * Keep it pure data (no imports) so scripts and the site can both read it.
 */

export type IconEntry = {
  /** kebab-case, unique: the install name is `<name>-icon` and the component `<Name>Icon`. */
  name: string
  /** The Lucide icon the shapes come from, which decides the licence notice the file carries. */
  lucide: string
  title: string
  category: IconCategory
  /** What the motion does, in a few words, such as "Swings side to side, then settles." */
  motion: string
  /** Plays over and over by default, for a state such as loading. Other icons play on hover. */
  loop?: boolean
  /** Other words people search for. */
  tags?: string[]
}

export const iconCategories = [
  { id: "arrows", title: "Arrows and navigation" },
  { id: "actions", title: "Actions" },
  { id: "status", title: "Status and alerts" },
  { id: "communication", title: "Communication" },
  { id: "media", title: "Media" },
  { id: "interface", title: "Interface" },
  { id: "files", title: "Files and data" },
  { id: "commerce", title: "Commerce and charts" },
  { id: "objects", title: "Time, weather and things" },
] as const

export type IconCategory = (typeof iconCategories)[number]["id"]

// ─── Arrows and navigation ────────────────────────────────────────────────────
const arrows: IconEntry[] = [
  {
    name: "arrow-right",
    lucide: "arrow-right",
    title: "Arrow Right",
    category: "arrows",
    motion: "Nudges forward and springs back.",
    tags: ["next", "forward", "continue"],
  },
]

// ─── Actions ──────────────────────────────────────────────────────────────────
const actions: IconEntry[] = [
  {
    name: "copy",
    lucide: "copy",
    title: "Copy",
    category: "actions",
    motion: "The front sheet lifts off the back one and settles.",
    tags: ["duplicate", "clipboard"],
  },
]

// ─── Status and alerts ────────────────────────────────────────────────────────
const status: IconEntry[] = [
  {
    name: "check",
    lucide: "check",
    title: "Check",
    category: "status",
    motion: "The tick draws itself.",
    tags: ["done", "success", "tick", "confirm"],
  },
  {
    name: "loader",
    lucide: "loader",
    title: "Loader",
    category: "status",
    motion: "Spokes turn, one step at a time.",
    loop: true,
    tags: ["loading", "spinner", "wait", "busy"],
  },
]

// ─── Communication ────────────────────────────────────────────────────────────
const communication: IconEntry[] = [
  {
    name: "bell",
    lucide: "bell",
    title: "Bell",
    category: "communication",
    motion: "Swings side to side, then settles.",
    tags: ["notification", "alert", "ring"],
  },
  {
    name: "mail",
    lucide: "mail",
    title: "Mail",
    category: "communication",
    motion: "The flap folds up, open, and back down.",
    tags: ["email", "envelope", "message", "inbox"],
  },
  {
    name: "message-circle",
    lucide: "message-circle",
    title: "Message Circle",
    category: "communication",
    motion: "The bubble pops out from its tail.",
    tags: ["chat", "comment", "speech", "bubble"],
  },
  {
    name: "message-square",
    lucide: "message-square",
    title: "Message Square",
    category: "communication",
    motion: "The bubble hops twice.",
    tags: ["chat", "comment", "speech", "conversation"],
  },
  {
    name: "send",
    lucide: "send",
    title: "Send",
    category: "communication",
    motion: "Flies out a little and glides back.",
    tags: ["paper plane", "submit", "share", "message"],
  },
  {
    name: "phone",
    lucide: "phone",
    title: "Phone",
    category: "communication",
    motion: "The handset rattles as it rings.",
    tags: ["call", "contact", "ring", "telephone"],
  },
  {
    name: "at-sign",
    lucide: "at-sign",
    title: "At Sign",
    category: "communication",
    motion: "The @ writes itself, ring first.",
    tags: ["email", "mention", "address", "at"],
  },
  {
    name: "inbox",
    lucide: "inbox",
    title: "Inbox",
    category: "communication",
    motion: "The tray dips as a letter lands.",
    tags: ["mail", "messages", "tray", "received"],
  },
  {
    name: "megaphone",
    lucide: "megaphone",
    title: "Megaphone",
    category: "communication",
    motion: "Tips up and blares twice.",
    tags: ["announce", "broadcast", "marketing", "loudspeaker"],
  },
  {
    name: "users",
    lucide: "users",
    title: "Users",
    category: "communication",
    motion: "The heads bob up in turn.",
    tags: ["people", "team", "group", "members"],
  },
  {
    name: "user-plus",
    lucide: "user-plus",
    title: "User Plus",
    category: "communication",
    motion: "The plus spins in and pops.",
    tags: ["add user", "invite", "new member", "sign up"],
  },
  {
    name: "rss",
    lucide: "rss",
    title: "RSS",
    category: "communication",
    motion: "The dot pulses and the waves spread out in turn.",
    tags: ["feed", "subscribe", "blog", "news"],
  },
  {
    name: "bell-ring",
    lucide: "bell-ring",
    title: "Bell Ring",
    category: "communication",
    motion: "The bell swings and the ring marks shake.",
    tags: ["notification", "alarm", "ringing", "alert"],
  },
]

// ─── Media ────────────────────────────────────────────────────────────────────
const media: IconEntry[] = []

// ─── Interface ────────────────────────────────────────────────────────────────
const ui: IconEntry[] = [
  {
    name: "menu",
    lucide: "menu",
    title: "Menu",
    category: "interface",
    motion: "The lines shrink and stretch back in turn.",
    tags: ["hamburger", "navigation", "nav", "list"],
  },
  {
    name: "search",
    lucide: "search",
    title: "Search",
    category: "interface",
    motion: "The lens looks around in a small circle.",
    tags: ["find", "magnifier", "lookup", "zoom"],
  },
  {
    name: "settings",
    lucide: "settings",
    title: "Settings",
    category: "interface",
    motion: "The gear turns half a circle.",
    tags: ["gear", "cog", "preferences", "options"],
  },
  {
    name: "home",
    lucide: "house",
    title: "Home",
    category: "interface",
    motion: "Hops and lands with a little squash.",
    tags: ["house", "start", "dashboard", "main"],
  },
  {
    name: "eye",
    lucide: "eye",
    title: "Eye",
    category: "interface",
    motion: "Blinks.",
    tags: ["view", "show", "visible", "watch"],
  },
  {
    name: "eye-off",
    lucide: "eye-off",
    title: "Eye Off",
    category: "interface",
    motion: "Squints as the slash draws across.",
    tags: ["hide", "hidden", "invisible", "password"],
  },
  {
    name: "lock",
    lucide: "lock",
    title: "Lock",
    category: "interface",
    motion: "The shackle lifts and clicks shut.",
    tags: ["secure", "private", "password", "locked"],
  },
  {
    name: "unlock",
    lucide: "lock-open",
    title: "Unlock",
    category: "interface",
    motion: "The shackle swings open and back.",
    tags: ["open", "unlocked", "access", "lock open"],
  },
  {
    name: "layout-grid",
    lucide: "layout-grid",
    title: "Layout Grid",
    category: "interface",
    motion: "The tiles pulse in turn, clockwise.",
    tags: ["grid", "apps", "dashboard", "tiles"],
  },
  {
    name: "sliders",
    lucide: "sliders-horizontal",
    title: "Sliders",
    category: "interface",
    motion: "The knobs slide along their tracks in turn.",
    tags: ["filters", "adjust", "controls", "settings"],
  },
  {
    name: "ellipsis",
    lucide: "ellipsis",
    title: "Ellipsis",
    category: "interface",
    motion: "The dots hop left to right.",
    tags: ["more", "dots", "options", "overflow"],
  },
  {
    name: "grip",
    lucide: "grip-vertical",
    title: "Grip",
    category: "interface",
    motion: "The rows of dots swell top to bottom.",
    tags: ["drag", "handle", "reorder", "move"],
  },
  {
    name: "toggle",
    lucide: "toggle-right",
    title: "Toggle",
    category: "interface",
    motion: "The knob slides to off and back on.",
    tags: ["switch", "on", "off", "enable"],
  },
  {
    name: "panel-left",
    lucide: "panel-left",
    title: "Panel Left",
    category: "interface",
    motion: "The sidebar edge slides in and back.",
    tags: ["sidebar", "layout", "collapse", "drawer"],
  },
  {
    name: "user",
    lucide: "user",
    title: "User",
    category: "interface",
    motion: "The head pops up like a hello.",
    tags: ["person", "account", "profile", "avatar"],
  },
]

// ─── Files and data ───────────────────────────────────────────────────────────
const files: IconEntry[] = []

// ─── Commerce and charts ──────────────────────────────────────────────────────
const commerce: IconEntry[] = []

// ─── Time, weather and things ─────────────────────────────────────────────────
const objects: IconEntry[] = []

export const icons: IconEntry[] = [
  ...arrows,
  ...actions,
  ...status,
  ...communication,
  ...media,
  ...ui,
  ...files,
  ...commerce,
  ...objects,
]

export const iconItemName = (icon: IconEntry) => `${icon.name}-icon`
export const iconFile = (icon: IconEntry) => `registry/freeui/icons/${icon.name}-icon.tsx`
/** BellIcon for bell, ArrowRightIcon for arrow-right. */
export const iconComponent = (icon: IconEntry) =>
  `${icon.name.replace(/(^|-)([a-z0-9])/g, (_, _dash: string, char: string) => char.toUpperCase())}Icon`
