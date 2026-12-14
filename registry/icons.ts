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
  {
    name: "arrow-left",
    lucide: "arrow-left",
    title: "Arrow Left",
    category: "arrows",
    motion: "Nudges back and springs back.",
    tags: ["back", "previous", "left", "return"],
  },
  {
    name: "arrow-up",
    lucide: "arrow-up",
    title: "Arrow Up",
    category: "arrows",
    motion: "Nudges up and springs back.",
    tags: ["up", "top", "increase", "scroll"],
  },
  {
    name: "arrow-down",
    lucide: "arrow-down",
    title: "Arrow Down",
    category: "arrows",
    motion: "Nudges down and springs back.",
    tags: ["down", "bottom", "decrease", "scroll"],
  },
  {
    name: "arrow-up-right",
    lucide: "arrow-up-right",
    title: "Arrow Up Right",
    category: "arrows",
    motion: "Nudges along its diagonal and springs back.",
    tags: ["outward", "link", "diagonal", "trend"],
  },
  {
    name: "chevron-right",
    lucide: "chevron-right",
    title: "Chevron Right",
    category: "arrows",
    motion: "Taps forward twice.",
    tags: ["next", "forward", "expand", "caret"],
  },
  {
    name: "chevron-left",
    lucide: "chevron-left",
    title: "Chevron Left",
    category: "arrows",
    motion: "Taps back twice.",
    tags: ["previous", "back", "collapse", "caret"],
  },
  {
    name: "chevron-down",
    lucide: "chevron-down",
    title: "Chevron Down",
    category: "arrows",
    motion: "Taps down twice.",
    tags: ["dropdown", "expand", "open", "caret"],
  },
  {
    name: "chevron-up",
    lucide: "chevron-up",
    title: "Chevron Up",
    category: "arrows",
    motion: "Taps up twice.",
    tags: ["collapse", "close", "up", "caret"],
  },
  {
    name: "external-link",
    lucide: "external-link",
    title: "External Link",
    category: "arrows",
    motion: "The arrow leaves the box and comes back.",
    tags: ["open", "new tab", "outbound", "link"],
  },
  {
    name: "undo",
    lucide: "undo-2",
    title: "Undo",
    category: "arrows",
    motion: "Winds back round its curve.",
    tags: ["back", "revert", "history", "reverse"],
  },
  {
    name: "redo",
    lucide: "redo-2",
    title: "Redo",
    category: "arrows",
    motion: "Winds forward round its curve.",
    tags: ["forward", "repeat", "history", "again"],
  },
  {
    name: "refresh",
    lucide: "refresh-cw",
    title: "Refresh",
    category: "arrows",
    motion: "Turns a full circle.",
    tags: ["reload", "sync", "update", "retry"],
  },
  {
    name: "maximize",
    lucide: "maximize-2",
    title: "Maximize",
    category: "arrows",
    motion: "The corners push outwards and settle.",
    tags: ["expand", "fullscreen", "enlarge", "grow"],
  },
  {
    name: "minimize",
    lucide: "minimize-2",
    title: "Minimize",
    category: "arrows",
    motion: "The corners pull inwards and settle.",
    tags: ["shrink", "collapse", "exit fullscreen", "reduce"],
  },
  {
    name: "log-in",
    lucide: "log-in",
    title: "Log In",
    category: "arrows",
    motion: "The arrow slides in through the door.",
    tags: ["sign in", "enter", "login", "account"],
  },
  {
    name: "log-out",
    lucide: "log-out",
    title: "Log Out",
    category: "arrows",
    motion: "The arrow slides out of the door.",
    tags: ["sign out", "exit", "logout", "leave"],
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
  {
    name: "circle-check",
    lucide: "circle-check",
    title: "Circle Check",
    category: "status",
    motion: "The circle draws round, then the tick.",
    tags: ["success", "done", "complete", "verified"],
  },
  {
    name: "circle-x",
    lucide: "circle-x",
    title: "Circle X",
    category: "status",
    motion: "Shakes its head.",
    tags: ["error", "cancel", "close", "failed"],
  },
  {
    name: "circle-alert",
    lucide: "circle-exclamation-point",
    title: "Circle Alert",
    category: "status",
    motion: "The exclamation mark jumps twice.",
    tags: ["warning", "error", "attention", "exclamation"],
  },
  {
    name: "triangle-alert",
    lucide: "triangle-exclamation-point",
    title: "Triangle Alert",
    category: "status",
    motion: "Wobbles on its base, then settles.",
    tags: ["warning", "caution", "danger", "exclamation"],
  },
  {
    name: "info",
    lucide: "info",
    title: "Info",
    category: "status",
    motion: "The dot hops and lands on its stem.",
    tags: ["information", "about", "help", "details"],
  },
  {
    name: "circle-help",
    lucide: "circle-question-mark",
    title: "Circle Help",
    category: "status",
    motion: "The question mark tilts, puzzled.",
    tags: ["question", "help", "faq", "support"],
  },
  {
    name: "badge-check",
    lucide: "badge-check",
    title: "Badge Check",
    category: "status",
    motion: "The badge turns like a stamp and the tick redraws.",
    tags: ["verified", "certified", "approved", "seal"],
  },
  {
    name: "shield-check",
    lucide: "shield-check",
    title: "Shield Check",
    category: "status",
    motion: "The shield lifts and the tick redraws.",
    tags: ["secure", "protected", "safe", "privacy"],
  },
  {
    name: "loader-circle",
    lucide: "loader-circle",
    title: "Loader Circle",
    category: "status",
    motion: "The arc spins round.",
    loop: true,
    tags: ["loading", "spinner", "progress", "pending"],
  },
  {
    name: "sparkles",
    lucide: "sparkles",
    title: "Sparkles",
    category: "status",
    motion: "The stars twinkle in turn.",
    tags: ["ai", "magic", "new", "shine"],
  },
  {
    name: "zap",
    lucide: "zap",
    title: "Zap",
    category: "status",
    motion: "The bolt flickers like a strike.",
    tags: ["lightning", "power", "fast", "energy"],
  },
  {
    name: "activity",
    lucide: "activity",
    title: "Activity",
    category: "status",
    motion: "The pulse line draws over and over.",
    loop: true,
    tags: ["pulse", "heartbeat", "live", "monitor"],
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
]

// ─── Media ────────────────────────────────────────────────────────────────────
const media: IconEntry[] = []

// ─── Interface ────────────────────────────────────────────────────────────────
const ui: IconEntry[] = []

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
