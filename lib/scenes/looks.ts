// Starting points for the Hero Builder. A look sets type, colour and shape and leaves the photo and
// the words alone, so any look goes with any set. Each set also has a starting hero: a made-up
// business that fits the set, with words and a look chosen for it.

import type { HeroConfig } from "@/lib/scenes/hero"
import { photoPath, photoSets, type PhotoSet } from "@/registry/photos"

export type Look = { id: string; name: string; config: Partial<HeroConfig> }

export const looks: Look[] = [
  {
    id: "editorial",
    name: "Editorial",
    config: { headingFont: "newsreader", bodyFont: "inter", titleWeight: 400, uppercase: false, tracking: -0.02, leading: 1.02, radius: 0, secondaryStyle: "text", ground: "#f5f1ea", text: "#1c1a17", accent: "#1c1a17", accentText: "#f5f1ea" },
  },
  {
    id: "swiss",
    name: "Swiss",
    config: { headingFont: "inter", bodyFont: "inter", titleWeight: 700, uppercase: false, tracking: -0.045, leading: 0.98, radius: 0, secondaryStyle: "outline", ground: "#ffffff", text: "#0a0a0a", accent: "#e30613", accentText: "#ffffff" },
  },
  {
    id: "poster",
    name: "Poster",
    config: { layout: "poster", headingFont: "anton", bodyFont: "space-grotesk", titleWeight: 400, uppercase: true, tracking: -0.01, leading: 0.88, titleSize: 4, radius: 0, secondaryStyle: "outline", onPhoto: "light", wash: 0.45, accent: "#ffe14d", accentText: "#111111" },
  },
  {
    id: "luxury",
    name: "Luxury",
    config: { headingFont: "cormorant-garamond", bodyFont: "manrope", titleWeight: 500, uppercase: true, tracking: 0.08, leading: 1.1, titleSize: 2, radius: 0, secondaryStyle: "text", ground: "#111110", text: "#ede6d6", accent: "#c9a96e", accentText: "#111110" },
  },
  {
    id: "soft",
    name: "Soft",
    config: { headingFont: "fraunces", bodyFont: "dm-sans", titleWeight: 400, uppercase: false, tracking: -0.02, leading: 1.05, radius: 99, secondaryStyle: "outline", ground: "#f6efe6", text: "#3b2f27", accent: "#b6603a", accentText: "#fff8f0" },
  },
  {
    id: "tech",
    name: "Tech",
    config: { headingFont: "geist", bodyFont: "geist", titleWeight: 600, uppercase: false, tracking: -0.04, leading: 1, radius: 0.5, secondaryStyle: "outline", ground: "#0b0b10", text: "#f1f1f4", accent: "#7c6cff", accentText: "#ffffff" },
  },
  {
    id: "brutal",
    name: "Brutal",
    config: { headingFont: "space-grotesk", bodyFont: "jetbrains-mono", titleWeight: 700, uppercase: true, tracking: -0.03, leading: 0.92, radius: 0, secondaryStyle: "outline", ground: "#e8e6df", text: "#000000", accent: "#000000", accentText: "#e8e6df" },
  },
  {
    id: "playful",
    name: "Playful",
    config: { headingFont: "bricolage-grotesque", bodyFont: "dm-sans", titleWeight: 800, uppercase: false, tracking: -0.04, leading: 0.95, titleSize: 4, radius: 99, secondaryStyle: "text", ground: "#fff4e0", text: "#1d1a3a", accent: "#ff5a36", accentText: "#ffffff" },
  },
  {
    id: "classic",
    name: "Classic",
    config: { headingFont: "playfair-display", bodyFont: "inter", titleWeight: 600, uppercase: false, tracking: -0.01, leading: 1.08, radius: 0.25, secondaryStyle: "outline", ground: "#fbfaf7", text: "#1f2a24", accent: "#24473a", accentText: "#ffffff" },
  },
]

type Opening = Pick<HeroConfig, "brand" | "links" | "eyebrow" | "title" | "description" | "primary" | "secondary" | "caption" | "layout" | "align" | "onPhoto" | "wash"> & {
  look: string
  photo: string
}

/** A first hero per set. Every business here is made up. */
const openings: Record<string, Opening> = {
  "coastal-kitchen": {
    brand: "Ostra", links: ["Menu", "The kitchen", "Find us"], eyebrow: "Seafood and wine, Cascais",
    title: "Whatever the boats brought in", description: "A small dining room above the harbour. The menu is written at noon, after the catch comes in.",
    primary: "Book a table", secondary: "See the menu", caption: "The dining room, late morning",
    layout: "overlay", align: "start", onPhoto: "light", wash: 0.55, look: "editorial", photo: "dining-room",
  },
  "pine-cabins": {
    brand: "Hollow Pines", links: ["Cabins", "Sauna", "Getting here"], eyebrow: "Six cabins by a lake",
    title: "Nothing to do but the lake", description: "Timber cabins in the pines, a wood-fired sauna on the jetty and breakfast at your door.",
    primary: "Check dates", secondary: "The cabins", caption: "Cabin four, early autumn",
    layout: "card", align: "start", onPhoto: "light", wash: 0.3, look: "soft", photo: "cabin-by-the-lake",
  },
  townhouses: {
    brand: "Alder Row", links: ["The houses", "How they are built", "Viewings"], eyebrow: "Five houses, Bristol",
    title: "Built to last a century", description: "Brick townhouses by one architect and one builder, with oak floors, a garden each and the drawings kept for whoever lives there next.",
    primary: "Book a viewing", secondary: "See the houses", caption: "Alder Row from the street",
    layout: "editorial", align: "start", onPhoto: "light", wash: 0.4, look: "classic", photo: "street",
  },
  upland: {
    brand: "Fellwalk", links: ["Jackets", "Packs", "Repairs"], eyebrow: "Made in the Lake District",
    title: "Kit for wet hills", description: "Wool and waxed cotton cut in our workshop, and mended there for as long as you wear it.",
    primary: "Shop the range", secondary: "Our repairs", caption: "Above Langdale, November",
    layout: "poster", align: "start", onPhoto: "light", wash: 0.5, look: "poster", photo: "ridge",
  },
  "colour-studio": {
    brand: "Fizzy Goods", links: ["Shop", "Drops", "Stockists"], eyebrow: "New drop, every Friday",
    title: "Small things, loud colours", description: "Bottles, cups and odd little objects in colours that make a shelf smile.",
    primary: "Shop the drop", secondary: "Stockists", caption: "",
    layout: "split", align: "start", onPhoto: "light", wash: 0.3, look: "playful", photo: "stage",
  },
  "night-city": {
    brand: "Late Line", links: ["Lineup", "Venue", "Tickets"], eyebrow: "Friday 28 March, from 22:00",
    title: "The city after the last train", description: "Six rooms, twelve sets and a rooftop that stays open until the first one.",
    primary: "Get tickets", secondary: "See the lineup", caption: "",
    layout: "poster", align: "start", onPhoto: "light", wash: 0.5, look: "brutal", photo: "crossing",
  },
  "glass-forms": {
    brand: "Lumen", links: ["Product", "Pricing", "Docs"], eyebrow: "Now in public beta",
    title: "Your ledger, finally clear", description: "Lumen reconciles every account overnight and tells you in the morning what changed and why.",
    primary: "Start free", secondary: "Read the docs", caption: "",
    layout: "overlay", align: "start", onPhoto: "dark", wash: 0.5, look: "tech", photo: "ribbon",
  },
  "sunlit-studio": {
    brand: "Casa Sol", links: ["Treatments", "Classes", "Visit"], eyebrow: "Skin and slow movement, Lisbon",
    title: "Come in from the heat", description: "Facials, massage and small morning classes in a cool plaster studio off the square.",
    primary: "Book a visit", secondary: "Treatments", caption: "The studio, nine in the morning",
    layout: "overlay", align: "center", onPhoto: "light", wash: 0.35, look: "soft", photo: "plaster-room",
  },
}

/** The wide photos of a set, which can open a page, and its tall one for phones. */
export const heroPhotos = (set: PhotoSet) => set.photos.filter((photo) => photo.aspect === "21:9" || photo.aspect === "16:9")
export const portraitOf = (set: PhotoSet) => set.photos.find((photo) => photo.aspect === "9:16")

/** The photo part of a config for a photo in a set. */
export function setPhoto(set: PhotoSet, id: string): HeroConfig["photo"] {
  const photo = set.photos.find((p) => p.id === id) ?? heroPhotos(set)[0]!
  const portrait = portraitOf(set)
  return {
    src: photoPath(set.id, photo.id),
    night: photo.night ? photoPath(set.id, photo.id, true) : undefined,
    portrait: portrait ? photoPath(set.id, portrait.id) : undefined,
    alt: photo.alt,
    position: "center",
  }
}

const base: Omit<HeroConfig, keyof Opening | "photo" | "set"> = {
  photoSide: "end",
  height: 92,
  headingFont: "inter",
  bodyFont: "inter",
  titleSize: 3,
  titleWeight: 600,
  uppercase: false,
  tracking: -0.03,
  leading: 1,
  ground: "#ffffff",
  text: "#111111",
  accent: "#111111",
  accentText: "#ffffff",
  radius: 0.5,
  secondaryStyle: "outline",
  motion: true,
}

export const getLook = (id: string) => looks.find((look) => look.id === id)

/** A look applied to a config. On-photo choices stay unless the look sets them. */
export const withLook = (config: HeroConfig, look: Look): HeroConfig => ({ ...config, ...look.config })

/** The starting hero for a set: its made-up business, its photo and its look. */
export function openingFor(setId: string): HeroConfig {
  const set = photoSets.find((s) => s.id === setId) ?? photoSets[0]!
  const { look, photo, ...opening } = openings[set.id] ?? openings["coastal-kitchen"]!
  const config: HeroConfig = { ...base, ...opening, set: set.id, photo: setPhoto(set, photo) }
  const chosen = getLook(look)
  // The look's layout gives way to the opening's: the opening was composed for its photo.
  return chosen ? { ...withLook(config, chosen), layout: opening.layout, onPhoto: opening.onPhoto, wash: opening.wash } : config
}

const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]!

/** A random hero: any set, any look, any layout. For finding a direction nobody asked for. */
export function shuffle(current: HeroConfig): HeroConfig {
  const set = pick(photoSets)
  const opening = openingFor(set.id)
  const layout = pick(["overlay", "card", "split", "poster", "editorial"] as const)
  const align = layout === "split" || layout === "editorial" ? "start" : pick(["start", "center", "start"] as const)
  return { ...withLook(opening, pick(looks)), layout, align, photoSide: pick(["start", "end"] as const), motion: current.motion }
}
