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
const files: IconEntry[] = [
  {
    name: "file",
    lucide: "file",
    title: "File",
    category: "files",
    motion: "The sheet lifts and tips back, then settles.",
    tags: ["document", "page", "blank"],
  },
  {
    name: "file-text",
    lucide: "file-text",
    title: "File Text",
    category: "files",
    motion: "The lines of text write themselves in.",
    tags: ["document", "page", "text", "notes"],
  },
  {
    name: "folder",
    lucide: "folder",
    title: "Folder",
    category: "files",
    motion: "Swells as if something dropped in, then settles.",
    tags: ["directory", "files", "collection"],
  },
  {
    name: "folder-open",
    lucide: "folder-open",
    title: "Folder Open",
    category: "files",
    motion: "The front flap drops further open and swings back.",
    tags: ["directory", "browse", "open"],
  },
  {
    name: "paperclip",
    lucide: "paperclip",
    title: "Paperclip",
    category: "files",
    motion: "Rocks side to side, as if clipping a sheet.",
    tags: ["attachment", "attach", "clip"],
  },
  {
    name: "clipboard",
    lucide: "clipboard",
    title: "Clipboard",
    category: "files",
    motion: "The clip lifts and snaps back down.",
    tags: ["paste", "board", "notes"],
  },
  {
    name: "database",
    lucide: "database",
    title: "Database",
    category: "files",
    motion: "The top disk lifts and the band follows.",
    tags: ["storage", "data", "server", "sql"],
  },
  {
    name: "cloud-upload",
    lucide: "cloud-upload",
    title: "Cloud Upload",
    category: "files",
    motion: "The arrow rises out of the cloud.",
    tags: ["upload", "sync", "backup"],
  },
  {
    name: "cloud-download",
    lucide: "cloud-download",
    title: "Cloud Download",
    category: "files",
    motion: "The arrow drops down out of the cloud.",
    tags: ["download", "sync", "save"],
  },
  {
    name: "file-plus",
    lucide: "file-plus",
    title: "File Plus",
    category: "files",
    motion: "The plus shrinks and pops back.",
    tags: ["new file", "add", "create", "document"],
  },
  {
    name: "layers",
    lucide: "layers",
    title: "Layers",
    category: "files",
    motion: "The layers spread apart and stack again.",
    tags: ["stack", "levels", "arrange"],
  },
  {
    name: "package",
    lucide: "package",
    title: "Package",
    category: "files",
    motion: "Rocks on its base, as if shaken.",
    tags: ["box", "parcel", "shipping", "delivery"],
  },
]

// ─── Commerce and charts ──────────────────────────────────────────────────────
const commerce: IconEntry[] = [
  {
    name: "cart",
    lucide: "shopping-cart",
    title: "Cart",
    category: "commerce",
    motion: "Rolls forward and back.",
    tags: ["shopping cart", "basket", "checkout", "buy"],
  },
  {
    name: "bag",
    lucide: "shopping-bag",
    title: "Bag",
    category: "commerce",
    motion: "Lifts by its handle and sets down.",
    tags: ["shopping bag", "shop", "purchase", "store"],
  },
  {
    name: "credit-card",
    lucide: "credit-card",
    title: "Credit Card",
    category: "commerce",
    motion: "Swipes forward with a tilt and slides back.",
    tags: ["payment", "card", "pay", "billing"],
  },
  {
    name: "wallet",
    lucide: "wallet",
    title: "Wallet",
    category: "commerce",
    motion: "The clasp slides out and clicks back in.",
    tags: ["money", "payment", "balance", "purse"],
  },
  {
    name: "dollar",
    lucide: "dollar-sign",
    title: "Dollar",
    category: "commerce",
    motion: "Flips like a tossed coin.",
    tags: ["money", "price", "currency", "usd"],
  },
  {
    name: "tag",
    lucide: "tag",
    title: "Tag",
    category: "commerce",
    motion: "Swings from its hole and settles.",
    tags: ["price", "label", "sale", "discount"],
  },
  {
    name: "gift",
    lucide: "gift",
    title: "Gift",
    category: "commerce",
    motion: "The lid pops up and drops back on.",
    tags: ["present", "reward", "birthday", "surprise"],
  },
  {
    name: "receipt",
    lucide: "receipt",
    title: "Receipt",
    category: "commerce",
    motion: "The amount writes itself onto the slip.",
    tags: ["invoice", "bill", "payment", "order"],
  },
  {
    name: "chart-bar",
    lucide: "chart-column",
    title: "Chart Bar",
    category: "commerce",
    motion: "The bars dip and rise in turn.",
    tags: ["bar chart", "column chart", "stats", "analytics"],
  },
  {
    name: "chart-line",
    lucide: "chart-line",
    title: "Chart Line",
    category: "commerce",
    motion: "The line draws itself across.",
    tags: ["line chart", "graph", "stats", "analytics"],
  },
  {
    name: "chart-pie",
    lucide: "chart-pie",
    title: "Chart Pie",
    category: "commerce",
    motion: "The slice pulls out and slots back in.",
    tags: ["pie chart", "share", "stats", "analytics"],
  },
  {
    name: "trending-up",
    lucide: "trending-up",
    title: "Trending Up",
    category: "commerce",
    motion: "The line draws upward and the arrowhead slides on.",
    tags: ["growth", "increase", "rise", "profit"],
  },
  {
    name: "trending-down",
    lucide: "trending-down",
    title: "Trending Down",
    category: "commerce",
    motion: "The line draws downward and the arrowhead slides on.",
    tags: ["decline", "decrease", "fall", "loss"],
  },
  {
    name: "percent",
    lucide: "percent",
    title: "Percent",
    category: "commerce",
    motion: "The two rings pop in turn.",
    tags: ["discount", "sale", "rate", "percentage"],
  },
]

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
