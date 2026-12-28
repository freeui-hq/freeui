/** Templates shown on the home page, chosen to look unlike each other. */
export const showcaseTemplates = ["agent-console", "saas-landing", "ai-chat", "studio", "docs-site", "stay"]

/** The photos on the home page: set, photo, whether it is the night one, and its place in the grid. */
export const showcasePhotos = [
  { set: "townhouses", id: "street", night: true, span: "col-span-6 row-span-2 md:col-span-3" },
  { set: "liquid-chrome", id: "pool", night: true, span: "col-span-3 md:col-span-2" },
  { set: "pine-cabins", id: "cabin-by-the-lake", night: true, span: "col-span-3 row-span-2 md:col-span-1" },
  { set: "paper-craft", id: "landscape", night: false, span: "col-span-3 md:col-span-2" },
  { set: "desert-modern", id: "house", night: true, span: "col-span-3 md:col-span-2" },
  { set: "glass-forms", id: "ribbon", night: true, span: "col-span-3 md:col-span-1" },
  { set: "alpine", id: "peaks", night: true, span: "col-span-6 md:col-span-3" },
]

/** The pieces to try on the home page, by tab and then by column. Each has an entry in pieces.tsx. */
export const showcasePieces = [
  { id: "agents", label: "Agents", columns: [["approval-card", "prompt-composer"], ["agent-tree"], ["usage-meter", "tool-call"]] },
  { id: "play", label: "Things to hold", columns: [["wallet-stack", "wheel-picker"], ["receipt-printer", "swipe-stack"], ["file-folder", "signature-pad"]] },
  { id: "charts", label: "Charts", columns: [["bar-chart", "mix-slider"], ["donut-chart", "sparkline"], ["watchlist", "area-chart"]] },
  { id: "inputs", label: "Inputs", columns: [["otp-field", "sign-in-card"], ["animated-checkbox", "animated-combobox"], ["hold-button", "stepper"]] },
]

/** Every template has a picture at two widths. After a change to one, run `pnpm build && pnpm shots`. */
export const shotWidths = [1280, 2560] as const
export const templateShot = (name: string, dark = false, width: (typeof shotWidths)[number] = 1280) =>
  `/images/templates/${name}${dark ? "-dark" : ""}${width === 1280 ? "" : `-${width}`}.webp`
export const templateShotSet = (name: string, dark = false) => shotWidths.map((width) => `${templateShot(name, dark, width)} ${width}w`).join(", ")
