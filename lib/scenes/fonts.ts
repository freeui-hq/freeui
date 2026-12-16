// The typefaces the Hero Builder offers. They load from Google Fonts in the preview and in the code it
// writes, so the code works in any project, whatever its framework.

export type SceneFont = {
  id: string
  name: string
  /** The CSS font-family stack. */
  family: string
  /** The family as Google Fonts' css2 API takes it, with the weights it needs. */
  google: string
  kind: "sans" | "serif" | "display" | "mono"
}

const font = (name: string, fallback: string, kind: SceneFont["kind"], axes = "wght@300..800"): SceneFont => ({
  id: name.toLowerCase().replace(/\s+/g, "-"),
  name,
  family: `"${name}", ${fallback}`,
  google: `${name.replace(/\s+/g, "+")}:${axes}`,
  kind,
})

const sans = "ui-sans-serif, system-ui, sans-serif"
const serif = "ui-serif, Georgia, serif"

export const sceneFonts: SceneFont[] = [
  font("Inter", sans, "sans", "wght@300..800"),
  font("Geist", sans, "sans", "wght@300..800"),
  font("DM Sans", sans, "sans", "wght@300..800"),
  font("Manrope", sans, "sans", "wght@300..800"),
  font("Space Grotesk", sans, "sans", "wght@300..700"),
  font("Bricolage Grotesque", sans, "display", "wght@300..800"),
  font("Syne", sans, "display", "wght@400..800"),
  font("Archivo", sans, "sans", "wght@300..800"),
  font("Anton", sans, "display", "wght@400"),
  font("Bebas Neue", sans, "display", "wght@400"),
  font("Fraunces", serif, "serif", "wght@300..800"),
  font("Playfair Display", serif, "serif", "wght@400..800"),
  font("Instrument Serif", serif, "serif", "wght@400"),
  font("Cormorant Garamond", serif, "serif", "wght@300..700"),
  font("DM Serif Display", serif, "serif", "wght@400"),
  font("Newsreader", serif, "serif", "wght@300..700"),
  font("JetBrains Mono", "ui-monospace, monospace", "mono", "wght@300..700"),
]

export const getFont = (id: string) => sceneFonts.find((f) => f.id === id) ?? sceneFonts[0]!

/** The stylesheet link that loads the fonts a hero uses. */
export function googleFontsUrl(ids: string[]) {
  const families = [...new Set(ids)].map((id) => `family=${getFont(id).google}`).join("&")
  return `https://fonts.googleapis.com/css2?${families}&display=swap`
}

/** The heaviest weight a font has, for fonts that come in one weight only. */
export const fixedWeight = (id: string) => (/@400$/.test(getFont(id).google) ? 400 : null)
