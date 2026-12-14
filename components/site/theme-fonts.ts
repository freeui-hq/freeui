import {
  Atkinson_Hyperlegible_Next,
  EB_Garamond,
  Familjen_Grotesk,
  Hanken_Grotesk,
  IBM_Plex_Sans,
  Literata,
  Newsreader,
  Public_Sans,
  Schibsted_Grotesk,
  Source_Serif_4,
} from "next/font/google"

// The typefaces /themes offers, loaded here only for its preview. Nothing is preloaded: a font
// downloads when someone picks it. Each variable is named as the project's own next/font call names
// it, so the preview and the code it writes read the same variable.
const ibmPlexSans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-ibm-plex-sans", preload: false })
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", preload: false })
const hankenGrotesk = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken-grotesk", preload: false })
const schibstedGrotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted-grotesk", preload: false })
const familjenGrotesk = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen-grotesk", preload: false })
const atkinsonHyperlegibleNext = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson-hyperlegible-next",
  preload: false,
})
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", preload: false })
const sourceSerif4 = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif-4", preload: false })
const literata = Literata({ subsets: ["latin"], variable: "--font-literata", preload: false })
const ebGaramond = EB_Garamond({ subsets: ["latin"], variable: "--font-eb-garamond", preload: false })

export type ThemeFont = {
  id: string
  name: string
  /** What next/font/google exports it as. */
  loader: string
  /** The constant the layout keeps it in. */
  constant: string
  kind: "sans" | "serif"
  /** The variable the project's next/font call declares. */
  variable: string
  /** On this site: the class that declares the variable, and the value that previews the font. */
  className: string
  preview: string
}

const font = (
  name: string,
  loader: string,
  constant: string,
  kind: ThemeFont["kind"],
  loaded: { variable: string }
): ThemeFont => {
  const id = loader.toLowerCase().replaceAll("_", "-")
  return { id, name, loader, constant, kind, variable: `--font-${id}`, className: loaded.variable, preview: `var(--font-${id})` }
}

/** Geist first: it is what create-next-app sets up, and what this site wears. */
export const GEIST: ThemeFont = {
  id: "geist",
  name: "Geist",
  loader: "Geist",
  constant: "geistSans",
  kind: "sans",
  variable: "--font-geist-sans",
  className: "",
  preview: "var(--ff-text)",
}

export const THEME_FONTS: ThemeFont[] = [
  GEIST,
  font("IBM Plex Sans", "IBM_Plex_Sans", "ibmPlexSans", "sans", ibmPlexSans),
  font("Public Sans", "Public_Sans", "publicSans", "sans", publicSans),
  font("Hanken Grotesk", "Hanken_Grotesk", "hankenGrotesk", "sans", hankenGrotesk),
  font("Schibsted Grotesk", "Schibsted_Grotesk", "schibstedGrotesk", "sans", schibstedGrotesk),
  font("Familjen Grotesk", "Familjen_Grotesk", "familjenGrotesk", "sans", familjenGrotesk),
  font("Atkinson Hyperlegible Next", "Atkinson_Hyperlegible_Next", "atkinsonHyperlegibleNext", "sans", atkinsonHyperlegibleNext),
  font("Newsreader", "Newsreader", "newsreader", "serif", newsreader),
  font("Source Serif 4", "Source_Serif_4", "sourceSerif4", "serif", sourceSerif4),
  font("Literata", "Literata", "literata", "serif", literata),
  font("EB Garamond", "EB_Garamond", "ebGaramond", "serif", ebGaramond),
]

/** Every class that declares a preview variable, for the element around the builder. */
export const themeFontClasses = THEME_FONTS.map((entry) => entry.className).join(" ")
