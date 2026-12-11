// Builds a shadcn/ui theme (the CSS variables every FreeUI item reads) from four choices.
// Pure functions, so the theme builder and anything else can share them.

export type Greys = "tinted" | "neutral" | "warm" | "cool"

export type ThemeInput = {
  /** Hue of the primary colour, 0 to 360. */
  hue: number
  /** Chroma of the primary colour; below 0.04 it reads as grey. */
  chroma: number
  greys: Greys
  /** Base radius in rem. */
  radius: number
}

export type Oklch = readonly [l: number, c: number, h: number]

export const TOKENS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
] as const

export type Token = (typeof TOKENS)[number]
export type Palette = Record<Token, Oklch>
export type Theme = { radius: number; light: Palette; dark: Palette }

export const DEFAULT_THEME: ThemeInput = { hue: 268.9, chroma: 0.272, greys: "tinted", radius: 0.75 }

export const PRESETS = [
  { name: "FreeUI blue", hue: 268.9, chroma: 0.272 },
  { name: "Violet", hue: 296, chroma: 0.24 },
  { name: "Emerald", hue: 160, chroma: 0.15 },
  { name: "Amber", hue: 75, chroma: 0.17 },
  { name: "Rose", hue: 14, chroma: 0.21 },
  { name: "Graphite", hue: 270, chroma: 0.01 },
] as const

/** Grey hue and chroma per choice. Tinted greys lean toward the primary colour, as FreeUI's own do. */
const GREYS: Record<Greys, (hue: number) => { h: number; c: number }> = {
  tinted: (hue) => ({ h: hue, c: 0.033 }),
  neutral: () => ({ h: 0, c: 0 }),
  warm: () => ({ h: 60, c: 0.02 }),
  cool: () => ({ h: 250, c: 0.025 }),
}

/** Yellows and greens are only vivid when light, so their primary is lighter. Greys go near black. */
function primaryLightness(hue: number, chroma: number) {
  if (chroma < 0.04) return { light: 0.21, dark: 0.92 }
  const fromYellow = (((hue - 100) % 360) + 540) % 360 - 180
  const light = 0.5 + 0.3 * Math.exp(-((fromYellow / 38) ** 2))
  return { light, dark: Math.min(light + 0.07, 0.9) }
}

/** oklch to linear sRGB, clipped to the gamut. */
function linearRgb([l, c, h]: Oklch): [r: number, g: number, b: number] {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clip = (v: number) => Math.min(1, Math.max(0, v))
  return [
    clip(4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc),
    clip(-1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc),
    clip(-0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc),
  ]
}

/** WCAG contrast ratio between two colours. */
export function contrast(first: Oklch, second: Oklch) {
  const luminance = (color: Oklch) => {
    const [r, g, b] = linearRgb(color)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [a, b] = [luminance(first), luminance(second)]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** White text when it reads at 4.5:1 or better, otherwise whichever of white and ink reads better. */
function textOn(background: Oklch, ink: Oklch): Oklch {
  const white: Oklch = [0.99, 0, 0]
  if (contrast(white, background) >= 4.5) return white
  return contrast(ink, background) > contrast(white, background) ? ink : white
}

export function buildTheme({ hue, chroma, greys, radius }: ThemeInput): Theme {
  const g = GREYS[greys](hue)
  const grey = (l: number, scale: number): Oklch => [l, g.c * scale, g.h]
  const lightness = primaryLightness(hue, chroma)
  const chart = (l: number, step: number): Oklch => [l, Math.max(chroma, 0.12) * 0.6, (hue + step) % 360]

  const ink = grey(0.188, 1)
  const primary: Oklch = [lightness.light, chroma, hue]
  const light: Palette = {
    background: [1, 0, 0],
    foreground: ink,
    card: [1, 0, 0],
    "card-foreground": ink,
    popover: [1, 0, 0],
    "popover-foreground": ink,
    primary,
    "primary-foreground": textOn(primary, ink),
    secondary: grey(0.968, 0.15),
    "secondary-foreground": ink,
    muted: grey(0.968, 0.15),
    "muted-foreground": grey(0.503, 1),
    accent: [0.958, Math.min(chroma, 0.1) * 0.2, hue],
    "accent-foreground": [0.384, chroma * 0.77, hue],
    destructive: [0.626, 0.193, 23],
    border: grey(0.926, 0.33),
    input: grey(0.926, 0.33),
    ring: primary,
    "chart-1": primary,
    "chart-2": chart(0.6, 50),
    "chart-3": chart(0.62, 110),
    "chart-4": chart(0.66, 170),
    "chart-5": chart(0.64, 230),
    sidebar: grey(0.985, 0.1),
    "sidebar-foreground": ink,
    "sidebar-primary": primary,
    "sidebar-primary-foreground": textOn(primary, ink),
    "sidebar-accent": grey(0.968, 0.15),
    "sidebar-accent-foreground": ink,
    "sidebar-border": grey(0.926, 0.33),
    "sidebar-ring": primary,
  }

  const paper = grey(0.95, 0.33)
  const primaryDark: Oklch = [lightness.dark, chroma * 0.88, hue]
  const darkInk = grey(0.152, 0.45)
  const dark: Palette = {
    background: darkInk,
    foreground: paper,
    card: grey(0.185, 0.58),
    "card-foreground": paper,
    popover: grey(0.185, 0.58),
    "popover-foreground": paper,
    primary: primaryDark,
    "primary-foreground": textOn(primaryDark, darkInk),
    secondary: grey(0.221, 0.73),
    "secondary-foreground": paper,
    muted: grey(0.221, 0.73),
    "muted-foreground": grey(0.686, 0.94),
    accent: [0.252, chroma * 0.21, hue],
    "accent-foreground": [0.864, chroma * 0.25, hue],
    destructive: [0.663, 0.193, 22.3],
    border: grey(0.284, 0.91),
    input: grey(0.284, 0.91),
    ring: primaryDark,
    "chart-1": primaryDark,
    "chart-2": chart(0.68, 50),
    "chart-3": chart(0.7, 110),
    "chart-4": chart(0.74, 170),
    "chart-5": chart(0.72, 230),
    sidebar: grey(0.185, 0.58),
    "sidebar-foreground": paper,
    "sidebar-primary": primaryDark,
    "sidebar-primary-foreground": textOn(primaryDark, darkInk),
    "sidebar-accent": grey(0.221, 0.73),
    "sidebar-accent-foreground": paper,
    "sidebar-border": grey(0.284, 0.91),
    "sidebar-ring": primaryDark,
  }

  return { radius, light, dark }
}

const round = (value: number, digits: number) => Number(value.toFixed(digits))

export function oklch([l, c, h]: Oklch) {
  return c === 0 ? `oklch(${round(l, 3)} 0 0)` : `oklch(${round(l, 3)} ${round(c, 3)} ${round(h, 1)})`
}

function declarations(palette: Palette, indent: string) {
  return TOKENS.map((token) => `${indent}--${token}: ${oklch(palette[token])};`)
}

/** The CSS to paste over the :root and .dark blocks of a shadcn/ui globals.css. */
export function themeCss(theme: Theme) {
  return [
    ":root {",
    `  --radius: ${theme.radius}rem;`,
    ...declarations(theme.light, "  "),
    "}",
    "",
    ".dark {",
    ...declarations(theme.dark, "  "),
    "}",
    "",
  ].join("\n")
}

/** The same variables scoped to one element, for a live preview inside a page. */
export function scopedThemeCss(theme: Theme, selector: string) {
  const inline = (palette: Palette) => TOKENS.map((token) => `--${token}:${oklch(palette[token])}`).join(";")
  return `${selector}{--radius:${theme.radius}rem;${inline(theme.light)}}.dark ${selector}{${inline(theme.dark)}}`
}
