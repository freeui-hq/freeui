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
const objects: IconEntry[] = [
  {
    name: "sun",
    lucide: "sun",
    title: "Sun",
    category: "objects",
    motion: "The rays turn an eighth and the core breathes.",
    tags: ["weather", "day", "light mode", "bright"],
  },
  {
    name: "moon",
    lucide: "moon",
    title: "Moon",
    category: "objects",
    motion: "Rocks on its curve like a cradle.",
    tags: ["night", "dark mode", "sleep", "theme"],
  },
  {
    name: "cloud",
    lucide: "cloud",
    title: "Cloud",
    category: "objects",
    motion: "Drifts on the wind and settles.",
    tags: ["weather", "sky", "storage", "upload"],
  },
  {
    name: "cloud-rain",
    lucide: "cloud-rain",
    title: "Cloud Rain",
    category: "objects",
    motion: "Drops fall one after another.",
    tags: ["weather", "rain", "storm", "forecast"],
  },
  {
    name: "snowflake",
    lucide: "snowflake",
    title: "Snowflake",
    category: "objects",
    motion: "Twirls as it drifts down.",
    tags: ["snow", "winter", "cold", "freeze"],
  },
  {
    name: "clock",
    lucide: "clock",
    title: "Clock",
    category: "objects",
    motion: "The hands sweep once around.",
    tags: ["time", "hour", "schedule", "history"],
  },
  {
    name: "calendar",
    lucide: "calendar",
    title: "Calendar",
    category: "objects",
    motion: "The rings tug up in turn.",
    tags: ["date", "schedule", "event", "month"],
  },
  {
    name: "timer",
    lucide: "timer",
    title: "Timer",
    category: "objects",
    motion: "The button presses and the hand sweeps round.",
    tags: ["stopwatch", "countdown", "time", "duration"],
  },
  {
    name: "hourglass",
    lucide: "hourglass",
    title: "Hourglass",
    category: "objects",
    motion: "Turns over.",
    tags: ["time", "wait", "sand", "pending"],
  },
  {
    name: "map-pin",
    lucide: "map-pin",
    title: "Map Pin",
    category: "objects",
    motion: "Drops onto its point and bounces.",
    tags: ["location", "place", "marker", "address"],
  },
  {
    name: "globe",
    lucide: "globe",
    title: "Globe",
    category: "objects",
    motion: "The meridian turns as the globe spins.",
    tags: ["world", "earth", "language", "web"],
  },
  {
    name: "compass",
    lucide: "compass",
    title: "Compass",
    category: "objects",
    motion: "The needle swings and settles.",
    tags: ["direction", "navigation", "explore", "north"],
  },
  {
    name: "rocket",
    lucide: "rocket",
    title: "Rocket",
    category: "objects",
    motion: "Lifts off with its exhaust flaring.",
    tags: ["launch", "ship", "startup", "boost"],
  },
  {
    name: "lightbulb",
    lucide: "lightbulb",
    title: "Lightbulb",
    category: "objects",
    motion: "Flickers on.",
    tags: ["idea", "tip", "hint", "light"],
  },
  {
    name: "coffee",
    lucide: "coffee",
    title: "Coffee",
    category: "objects",
    motion: "Steam rises in turn.",
    tags: ["cup", "drink", "break", "cafe"],
  },
  {
    name: "flame",
    lucide: "flame",
    title: "Flame",
    category: "objects",
    motion: "Flickers from its base.",
    tags: ["fire", "hot", "trending", "burn"],
  },
  {
    name: "key",
    lucide: "key",
    title: "Key",
    category: "objects",
    motion: "Turns as if in a lock.",
    tags: ["password", "access", "unlock", "security"],
  },
  {
    name: "gauge",
    lucide: "gauge",
    title: "Gauge",
    category: "objects",
    motion: "The needle drops and revs back.",
    tags: ["speed", "performance", "meter", "dashboard"],
  },
]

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
