// Starting points for the Hero Builder. A look sets type, colour and shape and leaves the photo and
// the words alone, so any look goes with any set. Each set also has a starting hero: a made-up
// business that fits the set, with words and a look chosen for it.

import { layouts, type ExtraPhoto, type HeroConfig } from "@/lib/scenes/hero"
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
  "morning-cafe": {
    brand: "Early Bird", links: ["Menu", "Beans", "Find us"], eyebrow: "Coffee and bread from 7am",
    title: "Open before the town wakes", description: "Sourdough from our own oven, coffee from a roaster down the road, and the best window seat in the street.",
    primary: "See the menu", secondary: "Find us", caption: "The counter at opening time",
    layout: "collage", align: "start", onPhoto: "light", wash: 0.5, look: "soft", photo: "counter",
  },
  "clean-clinic": {
    brand: "Mint Dental", links: ["Treatments", "Prices", "Our team"], eyebrow: "Family dentist, Leeds",
    title: "The calm kind of dentist", description: "Unhurried appointments, prices on the wall and a team that explains everything before they start.",
    primary: "Book a check-up", secondary: "See prices", caption: "",
    layout: "panel", align: "start", onPhoto: "dark", wash: 0.3, look: "classic", photo: "reception",
  },
  "desert-modern": {
    brand: "Casa Mesa", links: ["Projects", "Studio", "Contact"], eyebrow: "Architecture, Marfa and Tucson",
    title: "Houses that keep the sun out", description: "Thick clay walls, deep windows and courtyards: buildings made for the heat they stand in.",
    primary: "See projects", secondary: "The studio", caption: "House on the Mesa, 2025",
    layout: "editorial", align: "start", onPhoto: "light", wash: 0.4, look: "swiss", photo: "house",
  },
  playroom: {
    brand: "Little Arc", links: ["Toys", "Ages", "Gifts"], eyebrow: "Wooden toys for 0 to 6",
    title: "Toys that last longer than childhood", description: "Solid wood, water-based colours and nothing that beeps. Made to be handed down.",
    primary: "Shop toys", secondary: "Gift ideas", caption: "",
    layout: "card", align: "start", onPhoto: "dark", wash: 0.25, look: "playful", photo: "playroom",
  },
  "good-dog": {
    brand: "Muddy Paws", links: ["Walks", "Shop", "About"], eyebrow: "Dog walking and kit, Brighton",
    title: "Long walks, happy dogs", description: "Small-group walks on the Downs every weekday, and the leads and beds we use ourselves.",
    primary: "Book a walk", secondary: "Shop the kit", caption: "Out on the Downs, September",
    layout: "overlay", align: "start", onPhoto: "light", wash: 0.45, look: "soft", photo: "meadow",
  },
  "liquid-chrome": {
    brand: "MERCURY", links: ["Drop", "Tour", "Store"], eyebrow: "New album, out 14 May",
    title: "Liquid hours", description: "Eleven tracks, a world tour and a limited chrome vinyl pressing.",
    primary: "Pre-save", secondary: "Tour dates", caption: "",
    layout: "poster", align: "start", onPhoto: "light", wash: 0.4, look: "tech", photo: "pool",
  },
  "film-wedding": {
    brand: "Ivy and Thread", links: ["Weddings", "Flowers", "Enquire"], eyebrow: "Wedding flowers, the Cotswolds",
    title: "Flowers that look picked that morning", description: "Garden roses, wild grasses and whatever is best that week, arranged loose and left to move.",
    primary: "Enquire for your date", secondary: "See weddings", caption: "A September table at Hill Barn",
    layout: "arch", align: "center", onPhoto: "light", wash: 0.45, look: "luxury", photo: "table",
  },
  greenhouse: {
    brand: "Glasshouse", links: ["Plants", "Care", "Visit"], eyebrow: "Plants and pots, open Thursday to Sunday",
    title: "Grown here, under glass", description: "Ferns, palms and cuttings raised in a Victorian glasshouse, with advice on keeping them alive at home.",
    primary: "Shop plants", secondary: "Plan a visit", caption: "",
    layout: "card", align: "start", onPhoto: "light", wash: 0.3, look: "classic", photo: "glasshouse",
  },
  workshop: {
    brand: "Oak and Iron", links: ["Furniture", "Commissions", "Workshop"], eyebrow: "Made to order in Sheffield",
    title: "Furniture made one piece at a time", description: "Chairs and tables in walnut and oak, built by two people in one workshop and signed underneath.",
    primary: "Commission a piece", secondary: "See the work", caption: "The bench, late afternoon",
    layout: "editorial", align: "start", onPhoto: "light", wash: 0.45, look: "brutal", photo: "bench",
  },
  alpine: {
    brand: "Hochweiss", links: ["Courses", "Guides", "Stay"], eyebrow: "Ski school, Tyrol",
    title: "First tracks before nine", description: "Small groups, mountain guides and lessons that start where the lifts end.",
    primary: "Book a course", secondary: "Meet the guides", caption: "",
    layout: "overlay", align: "start", onPhoto: "dark", wash: 0.3, look: "swiss", photo: "peaks",
  },
  "tropical-resort": {
    brand: "Palmera", links: ["Rooms", "Pools", "Getting here"], eyebrow: "Twelve rooms on the Caribbean",
    title: "The water is right there", description: "White rooms, a pool on the edge of the sea and nothing on the schedule.",
    primary: "Check availability", secondary: "See rooms", caption: "",
    layout: "overlay", align: "center", onPhoto: "light", wash: 0.3, look: "playful", photo: "pool",
  },
  "paper-craft": {
    brand: "Penny Jar", links: ["How it works", "Pricing", "For schools"], eyebrow: "Pocket money, made simple",
    title: "Saving, made something to see", description: "Kids set a goal, parents add to it, and the jar fills up as they go.",
    primary: "Start a jar", secondary: "How it works", caption: "",
    layout: "split", align: "start", onPhoto: "dark", wash: 0.25, look: "soft", photo: "landscape",
  },
  "dark-still-life": {
    brand: "Vigna Scura", links: ["Wines", "Visit", "Club"], eyebrow: "Family winery since 1921",
    title: "Wines for long evenings", description: "Four reds from old vines on one hillside, aged slowly in the cellar beneath the house.",
    primary: "Shop wines", secondary: "Book a tasting", caption: "",
    layout: "overlay", align: "start", onPhoto: "light", wash: 0.3, look: "luxury", photo: "table",
  },
  "concrete-gym": {
    brand: "IRONWORKS", links: ["Training", "Coaches", "Join"], eyebrow: "Strength gym, open 5am to 11pm",
    title: "Lift heavy. Show up again.", description: "Platforms, real iron and coaches who write your program and watch you run it.",
    primary: "Book a free session", secondary: "Meet the coaches", caption: "",
    layout: "poster", align: "start", onPhoto: "light", wash: 0.45, look: "poster", photo: "floor",
  },
  "bright-office": {
    brand: "Fieldnote", links: ["Product", "Customers", "Careers"], eyebrow: "We're hiring in Berlin",
    title: "Meetings that end with a decision", description: "Fieldnote turns every meeting into a short list of who does what, by when, and checks in when it is due.",
    primary: "Try it free", secondary: "Open roles", caption: "",
    layout: "split", align: "start", onPhoto: "dark", wash: 0.3, look: "classic", photo: "studio",
  },
  "deep-space": {
    brand: "Orbitall", links: ["Model", "API", "Research"], eyebrow: "Now with a million-token context",
    title: "Ask it anything bigger", description: "A model for long documents, whole codebases and questions that take more than one step.",
    primary: "Get an API key", secondary: "Read the research", caption: "",
    layout: "overlay", align: "start", onPhoto: "light", wash: 0.3, look: "tech", photo: "horizon",
  },
}

/** The wide photos of a set, which can open a page, and its tall one for phones. */
export const heroPhotos = (set: PhotoSet) => set.photos.filter((photo) => photo.aspect === "21:9" || photo.aspect === "16:9")
export const portraitOf = (set: PhotoSet) => set.photos.find((photo) => photo.aspect === "9:16")
/** The rest of a set: details and moments that suit the Collage's small tiles. */
export const tilePhotos = (set: PhotoSet) => set.photos.filter((photo) => !heroPhotos(set).includes(photo) && photo !== portraitOf(set))

/** A photo of a set as one of the Collage's small tiles. */
export function setExtra(set: PhotoSet, id: string): ExtraPhoto {
  const photo = set.photos.find((p) => p.id === id)!
  return { src: photoPath(set.id, photo.id), night: photo.night ? photoPath(set.id, photo.id, true) : undefined, alt: photo.alt }
}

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

const base: Omit<HeroConfig, keyof Opening | "photo" | "set" | "extras"> = {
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
  const found = openings[set.id]
  if (!found) throw new Error(`No opening hero for the photo set "${set.id}" in lib/scenes/looks.ts`)
  const { look, photo, ...opening } = found
  const extras = tilePhotos(set).slice(0, 2).map((tile) => setExtra(set, tile.id))
  const config: HeroConfig = { ...base, ...opening, set: set.id, photo: setPhoto(set, photo), extras }
  const chosen = getLook(look)
  // The look's layout gives way to the opening's: the opening was composed for its photo.
  return chosen ? { ...withLook(config, chosen), layout: opening.layout, onPhoto: opening.onPhoto, wash: opening.wash } : config
}

const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]!

/** A random hero: any set, any look, any layout. For finding a direction nobody asked for. */
export function shuffle(current: HeroConfig): HeroConfig {
  const set = pick(photoSets)
  const opening = openingFor(set.id)
  const layout = pick(layouts.map((l) => l.id))
  // Centred words suit the layouts whose words float over the photo; the rest read from the left.
  const align = ["overlay", "card", "poster"].includes(layout) ? pick(["start", "center", "start"] as const) : "start"
  return { ...withLook(opening, pick(looks)), layout, align, photoSide: pick(["start", "end"] as const), motion: current.motion }
}
