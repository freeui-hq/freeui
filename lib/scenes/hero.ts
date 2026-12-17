// The Hero Builder's model. A hero is one plain object. `heroTree` turns it into an element tree and
// `heroCss` into a stylesheet, and every export (HTML, React, Vue, Svelte, the prompt) is written
// from those two, so the preview and the code cannot disagree. Nothing here depends on FreeUI,
// Tailwind or any UI library: the output is plain markup and CSS that drops into any project.

import { fixedWeight, getFont, googleFontsUrl } from "@/lib/scenes/fonts"

// What each layout needs: `sided` takes a side for the photo, `onPhoto` sets the words on the
// photo over a wash, and `tall` takes its height from the screen rather than from its content.
export const layouts = [
  { id: "overlay", name: "Full bleed", sided: false, onPhoto: true, tall: true, description: "The photo fills the hero and the words sit on it." },
  { id: "card", name: "Card", sided: false, onPhoto: false, tall: true, description: "The words sit on a card floating over the photo." },
  { id: "split", name: "Split", sided: true, onPhoto: false, tall: true, description: "The photo on one half, the words on a plain ground on the other." },
  { id: "panel", name: "Panel", sided: true, onPhoto: false, tall: true, description: "The photo fills the hero and a full-height panel beside it holds the name, the links and the words." },
  { id: "band", name: "Band", sided: false, onPhoto: false, tall: true, description: "The photo fills the hero and the words run along a plain band across its foot, the buttons to the right." },
  { id: "arch", name: "Arch", sided: true, onPhoto: false, tall: true, description: "A plain ground, the words on one side and the photo in a tall arched window on the other." },
  { id: "collage", name: "Collage", sided: true, onPhoto: false, tall: true, description: "The words beside three photos from the same set: one large, two small." },
  { id: "poster", name: "Poster", sided: false, onPhoto: true, tall: true, description: "A very large title set across the foot of the photo, like a printed poster." },
  { id: "editorial", name: "Editorial", sided: false, onPhoto: false, tall: false, description: "A title above a framed photo with a caption, like a magazine opening." },
] as const

export const getLayout = (id: HeroLayout) => layouts.find((layout) => layout.id === id)!

export type HeroLayout = (typeof layouts)[number]["id"]
export type Align = "start" | "center" | "end"

export type HeroPhoto = {
  src: string
  /** The same shot at night, shown when the visitor's system is in dark mode. */
  night?: string
  /** A tall crop for phones, and for the Arch's window. */
  portrait?: string
  alt: string
  /** CSS object-position: the point to keep in frame. */
  position: string
}

/** A further photo for the Collage. It fills a small tile, so it is cropped from its centre. */
export type ExtraPhoto = Pick<HeroPhoto, "src" | "night" | "alt">

export type HeroConfig = {
  layout: HeroLayout
  photo: HeroPhoto
  /** Up to two more photos, the small tiles of the Collage. */
  extras: ExtraPhoto[]
  /** The set the photo came from, if any, so the builder can offer its other photos. */
  set: string | null
  /** The name in the navigation bar; empty leaves the bar out. */
  brand: string
  links: string[]
  eyebrow: string
  title: string
  description: string
  primary: string
  secondary: string
  /** A credit or a place, under the photo (Editorial) or in its corner. */
  caption: string
  align: Align
  /** Which side the photo sits on, in the layouts that have one. */
  photoSide: "start" | "end"
  /** How much of the screen the hero takes, in svh. */
  height: number
  headingFont: string
  bodyFont: string
  /** 1 to 5: how large the title is for its layout. */
  titleSize: number
  titleWeight: number
  uppercase: boolean
  /** Letter spacing of the title in em. */
  tracking: number
  leading: number
  ground: string
  text: string
  accent: string
  accentText: string
  /** The words on the photo: light on a dark wash, or dark on a light one. */
  onPhoto: "light" | "dark"
  /** How strongly the photo is washed behind the words, 0 to 1. */
  wash: number
  /** Corner radius of buttons in rem. 99 makes pills. */
  radius: number
  secondaryStyle: "outline" | "text"
  motion: boolean
}

export type HeroNode = { tag: string; cls?: string; attrs?: Record<string, string>; children: (HeroNode | string)[] }

/** Every class starts with this, so the hero never collides with a project's own styles. */
export const PREFIX = "scene-hero"
const c = (element?: string) => (element ? `${PREFIX}__${element}` : PREFIX)

const h = (
  tag: string,
  cls?: string,
  children: (HeroNode | string | null | false | "" | undefined)[] = [],
  attrs?: Record<string, string>
): HeroNode => ({
  tag,
  cls,
  attrs,
  children: children.filter((child): child is HeroNode | string => Boolean(child)),
})

/** The Collage's small photos: the first two that have an address. */
export const collageExtras = (config: HeroConfig) => config.extras.filter((extra) => extra.src).slice(0, 2)

export const wordsOnPhoto = (config: HeroConfig) => getLayout(config.layout).onPhoto

/**
 * The photo as a picture element, so each screen downloads only the version it shows. `scheme`
 * pins the preview to light or dark, which a media query inside an iframe cannot be told. Only the
 * main photo asks to load first.
 */
function picture(photo: HeroPhoto | ExtraPhoto, scheme?: "light" | "dark", main = true): HeroNode {
  const sources: HeroNode[] = []
  const portrait = "portrait" in photo ? photo.portrait : undefined
  const showNight = Boolean(photo.night) && scheme === "dark"
  if (photo.night && scheme === undefined) sources.push(h("source", undefined, [], { media: "(prefers-color-scheme: dark)", srcset: photo.night }))
  if (portrait && !showNight) sources.push(h("source", undefined, [], { media: "(max-width: 639px)", srcset: portrait }))
  return h("picture", c("picture"), [
    ...sources,
    h("img", c("photo"), [], {
      src: showNight ? photo.night! : photo.src,
      alt: photo.alt,
      ...(main ? { fetchpriority: "high" } : {}),
      decoding: "async",
    }),
  ])
}

/** The Arch's window is tall, so it shows the phone crop when there is one, on every screen. */
function tallPicture(photo: HeroPhoto, scheme?: "light" | "dark"): HeroNode {
  if (!photo.portrait) return picture(photo, scheme)
  return picture({ src: photo.portrait, alt: photo.alt, position: "center" }, scheme)
}

/** The hero as an element tree: section, optional nav, photo, wash and the words. */
export function heroTree(config: HeroConfig, scheme?: "light" | "dark"): HeroNode {
  const { layout } = config
  const words = h("div", c("words"), [
    config.eyebrow && h("p", c("eyebrow"), [config.eyebrow]),
    h("h1", c("title"), [config.title]),
    config.description && h("p", c("description"), [config.description]),
    (config.primary || config.secondary) &&
      h("div", c("actions"), [
        config.primary && h("a", `${c("button")} ${c("button")}--primary`, [config.primary], { href: "#" }),
        config.secondary && h("a", `${c("button")} ${c("button")}--secondary`, [config.secondary], { href: "#" }),
      ]),
  ])
  const nav =
    config.brand &&
    h("nav", c("nav"), [
      h("a", c("brand"), [config.brand], { href: "#" }),
      config.links.length > 0 && h("div", c("links"), config.links.map((link) => h("a", undefined, [link], { href: "#" }))),
    ])
  const photo = picture(config.photo, scheme)
  const sided = `${c()} ${c()}--${layout} ${c()}--photo-${config.photoSide}`

  if (layout === "panel") {
    return h("section", sided, [h("div", c("media"), [photo]), h("div", c("panel"), [nav, words])])
  }
  if (layout === "band") {
    return h("section", `${c()} ${c()}--band`, [
      h("div", c("media"), [photo]),
      nav,
      h("div", c("band"), [h("div", c("inner"), [words])]),
    ])
  }
  if (layout === "arch") {
    return h("section", sided, [nav, h("div", c("inner"), [words, h("div", c("arch"), [tallPicture(config.photo, scheme)])])])
  }
  if (layout === "collage") {
    const tiles = [photo, ...collageExtras(config).map((extra) => picture(extra, scheme, false))]
    return h("section", sided, [
      nav,
      h("div", c("inner"), [
        words,
        h(
          "div",
          `${c("collage")} ${c("collage")}--${tiles.length}`,
          tiles.map((tile, i) => h("div", i === 0 ? `${c("tile")} ${c("tile")}--main` : c("tile"), [tile]))
        ),
      ]),
    ])
  }
  if (layout === "editorial") {
    return h("section", `${c()} ${c()}--editorial`, [
      nav,
      h("div", c("inner"), [words, h("figure", c("figure"), [photo, config.caption && h("figcaption", c("caption"), [config.caption])])]),
    ])
  }
  if (layout === "split") {
    return h("section", sided, [
      nav,
      h("div", c("inner"), [h("div", c("media"), [photo]), words]),
    ])
  }
  return h("section", `${c()} ${c()}--${layout}${wordsOnPhoto(config) ? ` ${c()}--on-photo` : ""}`, [
    h("div", c("media"), [photo, wordsOnPhoto(config) && h("div", c("wash"), [], { "aria-hidden": "true" })]),
    nav,
    h("div", c("inner"), [layout === "card" ? h("div", c("card"), [words]) : words]),
    layout !== "card" && config.caption && h("p", c("caption"), [config.caption]),
  ])
}

/** A colour with an alpha, from a hex colour. */
export function alpha(hex: string, amount: number) {
  const value = hex.replace("#", "")
  const full = value.length === 3 ? [...value].map((ch) => ch + ch).join("") : value
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
  return `rgb(${r} ${g} ${b} / ${Math.round(amount * 100) / 100})`
}

const round = (n: number) => Math.round(n * 100) / 100

/** The title's size for its layout: a fluid clamp from phones to wide screens. */
function titleSize({ layout, titleSize: s }: HeroConfig) {
  if (layout === "poster") return `clamp(3.25rem, ${round(6 + s * 2.2)}vw, ${round(7 + s * 2.2)}rem)`
  if (layout === "card" || layout === "panel" || layout === "band") return `clamp(2rem, ${round(2.4 + s * 0.6)}vw, ${round(2.4 + s * 0.5)}rem)`
  return `clamp(2.25rem, ${round(3 + s * 1.1)}vw, ${round(2.8 + s * 0.9)}rem)`
}

/** The stylesheet for a hero: plain CSS, every rule under .scene-hero, the choices as custom properties. */
export function heroCss(config: HeroConfig) {
  const heading = getFont(config.headingFont)
  const body = getFont(config.bodyFont)
  const light = config.onPhoto === "light"
  const washColor = light ? "#000000" : "#ffffff"
  const w = config.wash
  const a = config.align
  const radius = config.radius >= 99 ? "999px" : `${config.radius}rem`
  const textAlign = a === "center" ? "center" : a === "end" ? "right" : "left"
  const flexAlign = a === "center" ? "center" : a === "end" ? "flex-end" : "flex-start"

  // The wash is darkest where the words are.
  const wash =
    a === "center"
      ? `radial-gradient(75% 70% at 50% 55%, ${alpha(washColor, w)}, ${alpha(washColor, w * 0.4)})`
      : `linear-gradient(to top, ${alpha(washColor, w)}, ${alpha(washColor, w * 0.25)} 50%, ${alpha(washColor, 0)} 80%), linear-gradient(to ${a === "end" ? "left" : "right"}, ${alpha(washColor, w * 0.7)}, ${alpha(washColor, 0)} 70%)`

  const P = `.${PREFIX}`
  return `@import url("${googleFontsUrl([heading.id, body.id])}");

${P} {
  --scene-ground: ${config.ground};
  --scene-text: ${config.text};
  --scene-accent: ${config.accent};
  --scene-accent-text: ${config.accentText};
  --scene-on-photo: ${light ? "#ffffff" : "#111111"};
  --scene-radius: ${radius};
  --scene-heading: ${heading.family};
  --scene-body: ${body.family};
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-height: ${getLayout(config.layout).tall ? `max(${config.height}svh, 34rem)` : "auto"};
  overflow: hidden;
  background: var(--scene-ground);
  color: var(--scene-text);
  font-family: var(--scene-body);
  -webkit-font-smoothing: antialiased;
}
${P} *, ${P} *::before, ${P} *::after { box-sizing: border-box; }
${P}--on-photo { color: var(--scene-on-photo); }
${P}__picture { display: contents; }
${P}__photo { display: block; width: 100%; height: 100%; object-fit: cover; object-position: ${config.photo.position}; }
${P}__media { position: absolute; inset: 0; z-index: -1; overflow: hidden; background: var(--scene-ground); }
${P}__wash { position: absolute; inset: 0; background: ${wash}; }
${P}__nav { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 2rem; width: 100%; max-width: 78rem; margin: 0 auto; padding: 1.25rem 1.5rem; }
${P}__nav a { color: inherit; text-decoration: none; }
${P}__brand { font-family: var(--scene-heading); font-weight: ${fixedWeight(heading.id) ?? 600}; font-size: 1.125rem;${config.uppercase ? " letter-spacing: 0.08em; text-transform: uppercase;" : ""} }
${P}__links { display: none; gap: 1.75rem; font-size: 0.9375rem; opacity: 0.85; }
${P}__links a:hover { opacity: 0.7; }
${P}__inner { position: relative; flex: 1; display: flex; width: 100%; max-width: 78rem; margin: 0 auto; padding: 3rem 1.5rem; }
${P}__words { display: flex; flex-direction: column; align-items: ${flexAlign}; text-align: ${textAlign}; max-width: ${config.layout === "poster" ? "none" : "44rem"}; }
${P}__eyebrow { margin: 0 0 1rem; font-size: 0.875rem; font-weight: 500; letter-spacing: 0.04em; opacity: 0.8; }
${P}__title { margin: 0; font-family: var(--scene-heading); font-size: ${titleSize(config)}; font-weight: ${fixedWeight(heading.id) ?? config.titleWeight}; line-height: ${config.leading}; letter-spacing: ${config.tracking}em; text-wrap: balance;${config.uppercase ? " text-transform: uppercase;" : ""} }
${P}__description { margin: 1.5rem 0 0; max-width: 36rem; font-size: clamp(1rem, 1.15vw, 1.2rem); line-height: 1.6; opacity: 0.85; text-wrap: pretty; }
${P}__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2.25rem; justify-content: ${flexAlign}; }
${P}__button { display: inline-flex; align-items: center; height: 3rem; padding: 0 1.5rem; border-radius: var(--scene-radius); font-size: 0.9375rem; font-weight: 500; text-decoration: none; white-space: nowrap; transition: opacity 0.2s; }
${P}__button:hover { opacity: 0.85; }
${P}__button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
${P}__button--primary { background: var(--scene-accent); color: var(--scene-accent-text); }
${P}__button--secondary { color: inherit; ${config.secondaryStyle === "outline" ? "box-shadow: inset 0 0 0 1px currentColor;" : "padding: 0 0.5rem; text-decoration: underline; text-underline-offset: 0.3em;"} }
${P}__caption { position: absolute; right: 1.5rem; bottom: 1.25rem; margin: 0; font-size: 0.75rem; opacity: 0.75; }
${layoutCss(config)}
@media (min-width: 768px) {
  ${P}__links { display: flex; }
  ${P}__inner { padding: 4rem 2rem; }
  ${P}__nav { padding: 1.5rem 2rem; }
}${
    config.motion
      ? `
@media (prefers-reduced-motion: no-preference) {
  ${P}__photo { animation: scene-hero-settle 1.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
  ${P}__words > * { animation: scene-hero-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
  ${P}__words > :nth-child(2) { animation-delay: 0.08s; }
  ${P}__words > :nth-child(3) { animation-delay: 0.16s; }
  ${P}__words > :nth-child(4) { animation-delay: 0.24s; }
  @keyframes scene-hero-settle { from { transform: scale(1.05); } }
  @keyframes scene-hero-rise { from { opacity: 0; transform: translateY(0.75rem); } }
}`
      : ""
  }
`
}

function layoutCss(config: HeroConfig) {
  const P = `.${PREFIX}`
  const a = config.align
  const vertical = a === "center" ? "center" : "flex-end"
  const horizontal = a === "center" ? "center" : a === "end" ? "flex-end" : "flex-start"
  switch (config.layout) {
    case "overlay":
      return `${P}--overlay ${P}__inner { align-items: ${vertical}; justify-content: ${horizontal}; }`
    case "poster":
      return `${P}--poster ${P}__inner { align-items: flex-end; justify-content: ${horizontal}; padding-bottom: 2rem; }
${P}--poster ${P}__words { width: 100%; }
${P}--poster ${P}__eyebrow { order: 1; }
${P}--poster ${P}__description { order: 2; margin: 0; }
${P}--poster ${P}__actions { order: 3; margin-top: 1.5rem; }
${P}--poster ${P}__title { order: 4; margin-top: 2rem; }
${P}--poster ${P}__caption { top: 5.5rem; bottom: auto; }`
    case "card":
      return `${P}--card ${P}__inner { align-items: ${vertical}; justify-content: ${horizontal}; }
${P}--card ${P}__nav { color: var(--scene-on-photo); }
${P}__card { width: 100%; max-width: 34rem; padding: 2rem; border-radius: ${config.radius >= 99 ? "1.5rem" : "calc(var(--scene-radius) * 2)"}; background: var(--scene-ground); color: var(--scene-text); box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.45); }
@media (min-width: 768px) { ${P}__card { padding: 2.75rem; } }`
    case "split":
      return `${P}--split ${P}__inner { flex-direction: column; padding: 0; max-width: none; }
${P}--split ${P}__media { position: relative; inset: auto; z-index: 0; aspect-ratio: 4 / 3; }
${P}--split ${P}__words { justify-content: center; padding: 3rem 1.5rem; }
@media (min-width: 768px) {
  ${P}--split ${P}__inner { display: grid; grid-template-columns: 1fr 1fr; }
  ${P}--split ${P}__media { aspect-ratio: auto; min-height: 100%; }
  ${P}--split${P}--photo-end ${P}__media { order: 2; }
  ${P}--split ${P}__words { padding: 4rem clamp(2rem, 5vw, 5rem); }
}`
    case "panel":
      // On phones the photo sits above the panel; from tablets up the panel stands over the photo.
      return `${P}--panel ${P}__media { position: relative; inset: auto; z-index: 0; aspect-ratio: 4 / 3; }
${P}__panel { flex: 1; display: flex; flex-direction: column; background: var(--scene-ground); color: var(--scene-text); }
${P}--panel ${P}__links { display: none; }
${P}--panel ${P}__words { flex: 1; justify-content: flex-end; padding: 2.5rem 1.5rem 3rem; }
@media (min-width: 768px) {
  ${P}--panel { flex-direction: row; padding: 1rem; }
  ${P}--panel${P}--photo-start { justify-content: flex-end; }
  ${P}--panel ${P}__media { position: absolute; inset: 0; z-index: -1; aspect-ratio: auto; }
  ${P}__panel { flex: none; width: min(32rem, 46%); border-radius: ${config.radius >= 99 ? "1.5rem" : "calc(var(--scene-radius) * 2)"}; box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.45); }
  ${P}--panel ${P}__nav { padding: 1.75rem 2.5rem 0; }
  ${P}--panel ${P}__words { padding: 3rem 2.5rem 2.5rem; }
}
@media (min-width: 1100px) { ${P}--panel ${P}__links { display: flex; gap: 1.25rem; } }`
    case "band":
      // The name and links sit on the photo, so its top is shaded enough to read them.
      return `${P}--band ${P}__nav { color: var(--scene-on-photo); }
${P}--band ${P}__media::after { content: ""; position: absolute; inset: 0 0 auto; height: 9rem; background: linear-gradient(${alpha(config.onPhoto === "light" ? "#000000" : "#ffffff", 0.5)}, ${alpha(config.onPhoto === "light" ? "#000000" : "#ffffff", 0)}); }
${P}__band { margin-top: auto; background: var(--scene-ground); color: var(--scene-text); }
${P}--band ${P}__inner { flex: none; padding-block: 2rem; }
${P}--band ${P}__words { width: 100%; max-width: none; }
@media (min-width: 768px) {
  ${P}--band ${P}__inner { padding-block: 2.5rem; }
  ${P}--band ${P}__words { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 3rem; align-items: end; text-align: left; }
  ${P}--band ${P}__words > * { grid-column: 1; }
  ${P}--band ${P}__actions { grid-column: 2; grid-row: 1 / span 3; margin: 0; }
}`
    case "arch":
      return `${P}--arch ${P}__inner { flex-direction: column; justify-content: center; gap: 2.5rem; }
${P}__arch { width: 100%; max-width: 26rem; aspect-ratio: 4 / 5; align-self: center; overflow: hidden; border-radius: 999px 999px 0 0; }
${P}__arch ${P}__photo { object-position: ${config.photo.portrait ? "center" : config.photo.position}; }
@media (min-width: 768px) {
  ${P}--arch ${P}__inner { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); align-items: center; gap: clamp(2rem, 6vw, 6rem); }
  ${P}--arch${P}--photo-start ${P}__arch { order: -1; }
  ${P}__arch { justify-self: center; }
}`
    case "collage":
      return `${P}--collage ${P}__inner { flex-direction: column; justify-content: center; gap: 2.5rem; }
${P}__collage { display: grid; grid-template-columns: 3fr 2fr; grid-template-rows: 1fr 1fr; gap: 0.75rem; width: 100%; aspect-ratio: 5 / 4; }
${P}__collage--1 { grid-template-columns: 1fr; grid-template-rows: 1fr; }
${P}__collage--2 { grid-template-rows: 1fr; }
${P}__collage--3 ${P}__tile--main { grid-row: span 2; }
${P}__tile { min-height: 0; overflow: hidden; border-radius: ${config.radius >= 99 ? "1rem" : "calc(var(--scene-radius) / 2)"}; }
${P}__tile:not(${P}__tile--main) ${P}__photo { object-position: center; }
@media (min-width: 768px) {
  ${P}--collage ${P}__inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); align-items: center; gap: clamp(2rem, 5vw, 5rem); }
  ${P}--collage${P}--photo-start ${P}__collage { order: -1; }
}`
    case "editorial":
      return `${P}--editorial ${P}__inner { flex-direction: column; gap: 3rem; }
${P}--editorial ${P}__words { max-width: 62rem; }
${P}__figure { margin: 0; }
${P}__figure ${P}__photo { aspect-ratio: 16 / 9; height: auto; border-radius: ${config.radius >= 99 ? "1rem" : "calc(var(--scene-radius) / 2)"}; }
${P}--editorial ${P}__caption { position: static; margin-top: 0.75rem; }`
  }
}
