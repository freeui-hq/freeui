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
  {
    name: "plus",
    lucide: "plus",
    title: "Plus",
    category: "actions",
    motion: "The bars grow back out from the centre.",
    tags: ["add", "new", "create", "more"],
  },
  {
    name: "x",
    lucide: "x",
    title: "X",
    category: "actions",
    motion: "The two strokes draw in, one after the other.",
    tags: ["close", "cancel", "remove", "dismiss"],
  },
  {
    name: "trash",
    lucide: "trash",
    title: "Trash",
    category: "actions",
    motion: "The lid lifts, tips open and drops back.",
    tags: ["delete", "remove", "bin", "discard"],
  },
  {
    name: "download",
    lucide: "download",
    title: "Download",
    category: "actions",
    motion: "The arrow drops into the tray.",
    tags: ["save", "export", "get"],
  },
  {
    name: "upload",
    lucide: "upload",
    title: "Upload",
    category: "actions",
    motion: "The arrow rises out of the tray.",
    tags: ["import", "send", "attach"],
  },
  {
    name: "pencil",
    lucide: "pencil",
    title: "Pencil",
    category: "actions",
    motion: "Rocks on its tip, as if writing.",
    tags: ["edit", "write", "rename", "draw"],
  },
  {
    name: "share",
    lucide: "share-2",
    title: "Share",
    category: "actions",
    motion: "The links draw out from one node to the others.",
    tags: ["send", "network", "social"],
  },
  {
    name: "link",
    lucide: "link",
    title: "Link",
    category: "actions",
    motion: "The two links pull apart and snap back.",
    tags: ["url", "chain", "hyperlink", "connect"],
  },
  {
    name: "save",
    lucide: "save",
    title: "Save",
    category: "actions",
    motion: "Presses down like a stamp and springs back.",
    tags: ["disk", "floppy", "store"],
  },
  {
    name: "scissors",
    lucide: "scissors",
    title: "Scissors",
    category: "actions",
    motion: "The blades snip twice.",
    tags: ["cut", "trim", "clip"],
  },
  {
    name: "heart",
    lucide: "heart",
    title: "Heart",
    category: "actions",
    motion: "Beats twice.",
    tags: ["like", "love", "favourite"],
  },
  {
    name: "star",
    lucide: "star",
    title: "Star",
    category: "actions",
    motion: "Twists as it pops, then settles.",
    tags: ["favourite", "rate", "bookmark"],
  },
  {
    name: "bookmark",
    lucide: "bookmark",
    title: "Bookmark",
    category: "actions",
    motion: "The ribbon stretches down and settles.",
    tags: ["save", "read later", "tag"],
  },
  {
    name: "thumbs-up",
    lucide: "thumbs-up",
    title: "Thumbs Up",
    category: "actions",
    motion: "The hand tips up from the wrist.",
    tags: ["like", "approve", "vote", "good"],
  },
  {
    name: "archive",
    lucide: "archive",
    title: "Archive",
    category: "actions",
    motion: "The lid lifts and the label drops in.",
    tags: ["box", "store", "file away"],
  },
  {
    name: "filter",
    lucide: "funnel",
    title: "Filter",
    category: "actions",
    motion: "The funnel squeezes, as if pouring through.",
    tags: ["funnel", "sort", "refine"],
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
const media: IconEntry[] = [
  {
    name: "play",
    lucide: "play",
    title: "Play",
    category: "media",
    motion: "The triangle nudges forward.",
    tags: ["start", "video", "audio", "resume"],
  },
  {
    name: "pause",
    lucide: "pause",
    title: "Pause",
    category: "media",
    motion: "The two bars press down in turn.",
    tags: ["stop", "hold", "wait"],
  },
  {
    name: "volume",
    lucide: "volume-2",
    title: "Volume",
    category: "media",
    motion: "The sound waves draw out in turn.",
    tags: ["sound", "audio", "speaker", "loud"],
  },
  {
    name: "mute",
    lucide: "volume-x",
    title: "Mute",
    category: "media",
    motion: "The cross shakes no.",
    tags: ["silent", "sound off", "volume", "quiet"],
  },
  {
    name: "mic",
    lucide: "mic",
    title: "Mic",
    category: "media",
    motion: "The head pulses twice, picking up a voice.",
    tags: ["microphone", "record", "voice", "audio"],
  },
  {
    name: "camera",
    lucide: "camera",
    title: "Camera",
    category: "media",
    motion: "The lens closes and opens like a shutter.",
    tags: ["photo", "picture", "snapshot"],
  },
  {
    name: "image",
    lucide: "image",
    title: "Image",
    category: "media",
    motion: "The sun rises over the hill and sets back.",
    tags: ["picture", "photo", "gallery"],
  },
  {
    name: "video",
    lucide: "video",
    title: "Video",
    category: "media",
    motion: "The lens flares open, ready to record.",
    tags: ["camera", "record", "film", "call"],
  },
  {
    name: "music",
    lucide: "eighth-notes",
    title: "Music",
    category: "media",
    motion: "The notes rock in time.",
    tags: ["song", "audio", "note", "eighth notes"],
  },
  {
    name: "skip-forward",
    lucide: "skip-forward",
    title: "Skip Forward",
    category: "media",
    motion: "The triangle slides up to the bar.",
    tags: ["next", "track", "forward"],
  },
  {
    name: "repeat",
    lucide: "repeat",
    title: "Repeat",
    category: "media",
    motion: "The two arrows draw round their loops.",
    tags: ["loop", "again", "cycle"],
  },
  {
    name: "headphones",
    lucide: "headphones",
    title: "Headphones",
    category: "media",
    motion: "Bounces twice to the beat.",
    tags: ["audio", "listen", "music", "headset"],
  },
]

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
