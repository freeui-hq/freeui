// Writes a hero as code for any stack. Every format is the same element tree and the same CSS, so
// they look the same; only the syntax around them changes.

import { getFont } from "@/lib/scenes/fonts"
import { collageExtras, getLayout, heroCss, heroTree, wordsOnPhoto, type HeroConfig, type HeroNode } from "@/lib/scenes/hero"

export const formats = [
  { id: "html", name: "HTML", file: "hero.html" },
  { id: "react", name: "React", file: "Hero.jsx" },
  { id: "vue", name: "Vue", file: "Hero.vue" },
  { id: "svelte", name: "Svelte", file: "Hero.svelte" },
  { id: "prompt", name: "Prompt", file: "hero-prompt.md" },
] as const

export type Format = (typeof formats)[number]["id"]

const VOID = new Set(["img", "source", "br", "hr", "input"])

const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const escapeAttr = (text: string) => escapeText(text).replace(/"/g, "&quot;")

type Dialect = { cls: string; attr: (name: string) => string; text: (text: string) => string }

const html: Dialect = { cls: "class", attr: (name) => name, text: escapeText }
// JSX wants camelCase for these, and braces around text that holds JSX syntax.
const jsxNames: Record<string, string> = { srcset: "srcSet", fetchpriority: "fetchPriority" }
const jsx: Dialect = {
  cls: "className",
  attr: (name) => jsxNames[name] ?? name,
  text: (text) => (/[{}<>]/.test(text) ? `{${JSON.stringify(text)}}` : text),
}

function write(node: HeroNode, dialect: Dialect, depth = 0): string {
  const pad = "  ".repeat(depth)
  const attrs = [
    ...(node.cls ? [`${dialect.cls}="${node.cls}"`] : []),
    ...Object.entries(node.attrs ?? {}).map(([name, value]) => `${dialect.attr(name)}="${escapeAttr(value)}"`),
  ]
  const open = `<${node.tag}${attrs.length ? ` ${attrs.join(" ")}` : ""}`
  if (VOID.has(node.tag)) return `${pad}${open}${dialect === jsx ? " />" : ">"}`
  if (node.children.length === 0) return `${pad}${open}></${node.tag}>`
  if (node.children.every((child) => typeof child === "string")) {
    return `${pad}${open}>${node.children.map((child) => dialect.text(child as string)).join("")}</${node.tag}>`
  }
  const inner = node.children
    .map((child) => (typeof child === "string" ? `${pad}  ${dialect.text(child)}` : write(child, dialect, depth + 1)))
    .join("\n")
  return `${pad}${open}>\n${inner}\n${pad}</${node.tag}>`
}

/** Photo paths made absolute, for code that runs on another site. */
export function withOrigin(config: HeroConfig, origin: string): HeroConfig {
  const abs = (src?: string) => (src && src.startsWith("/") ? `${origin}${src}` : src)
  const { photo } = config
  return {
    ...config,
    photo: { ...photo, src: abs(photo.src)!, night: abs(photo.night), portrait: abs(photo.portrait) },
    extras: config.extras.map((extra) => ({ ...extra, src: abs(extra.src)!, night: abs(extra.night) })),
  }
}

/** A whole page, for the preview and the HTML export. */
export function heroDocument(config: HeroConfig, scheme?: "light" | "dark") {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(config.brand || config.title)}</title>
<style>
${heroCss(config)}
body { margin: 0; }
</style>
</head>
<body>
${write(heroTree(config, scheme), html)}
</body>
</html>
`
}

/** Every file a format writes, by name. */
export function exportFiles(config: HeroConfig, format: Format, origin: string): { name: string; code: string }[] {
  const hero = withOrigin(config, origin)
  const css = heroCss(hero)
  switch (format) {
    case "html":
      return [{ name: "hero.html", code: heroDocument(hero) }]
    case "react":
      return [
        {
          name: "Hero.jsx",
          code: `import "./hero.css"

export function Hero() {
  return (
${write(heroTree(hero), jsx, 2)}
  )
}
`,
        },
        { name: "hero.css", code: css },
      ]
    case "vue":
      return [
        {
          name: "Hero.vue",
          code: `<template>
${write(heroTree(hero), html, 1)}
</template>

<style>
${css}</style>
`,
        },
      ]
    case "svelte": {
      // Svelte keeps a component's styles to its own markup, which suits a hero; the fonts load in the head.
      const [, fonts, rules] = css.match(/^@import url\("([^"]+)"\);\n\n([\s\S]*)$/) ?? [null, null, css]
      return [
        {
          name: "Hero.svelte",
          code: `${fonts ? `<svelte:head>\n  <link rel="stylesheet" href="${fonts}" />\n</svelte:head>\n\n` : ""}${write(heroTree(hero), html)}

<style>
${rules}</style>
`,
        },
      ]
    }
    case "prompt":
      return [{ name: "hero-prompt.md", code: heroPrompt(hero) }]
  }
}

/**
 * A prompt that has an agent build the same hero in the project's own stack and UI library, using
 * the CSS as the reference rather than a file to paste.
 */
export function heroPrompt(config: HeroConfig) {
  const layout = getLayout(config.layout)
  const extras = config.layout === "collage" ? collageExtras(config) : []
  const heading = getFont(config.headingFont)
  const body = getFont(config.bodyFont)
  const words = [
    config.brand && `- Navigation: "${config.brand}" on the left${config.links.length ? `, links ${config.links.map((l) => `"${l}"`).join(", ")} on the right` : ""}.`,
    config.eyebrow && `- Eyebrow: "${config.eyebrow}"`,
    `- Title (the page's h1): "${config.title}"`,
    config.description && `- Description: "${config.description}"`,
    config.primary && `- Main button: "${config.primary}"`,
    config.secondary && `- Second button (${config.secondaryStyle === "outline" ? "outlined" : "a plain underlined link"}): "${config.secondary}"`,
    config.caption && `- Caption: "${config.caption}"`,
  ].filter(Boolean)
  return `Build the first screen (hero) of this site in the project's own stack, components and styling system. If it uses Tailwind, shadcn/ui, MUI, Chakra or similar, use those, and map the colours below onto its theme rather than hard-coding them in many places.

Layout: ${layout.name}. ${layout.description} Words aligned ${config.align === "start" ? "to the left" : config.align === "end" ? "to the right" : "to the centre"}${layout.sided ? `, photo on the ${config.photoSide === "start" ? "left" : "right"}` : ""}. ${layout.tall ? `At least ${config.height}% of the screen's height.` : ""}

Words, exactly:
${words.join("\n")}

Photo:
- ${config.photo.src}
  Alt text: "${config.photo.alt}". Crop it to fill (object-fit: cover), keeping ${config.photo.position} in frame.${config.photo.night ? `\n- Dark mode: ${config.photo.night}, the same shot at night. Show it when the visitor prefers dark, with a <picture> source, so only one downloads.` : ""}${config.photo.portrait ? (config.layout === "arch" ? `\n- The arched window shows ${config.photo.portrait}, a tall crop of the same scene, on every screen.` : `\n- Phones (below 640px): ${config.photo.portrait}, a tall crop.`) : ""}${extras.map((extra) => `\n- A small tile: ${extra.src}\n  Alt text: "${extra.alt}".${extra.night ? ` Dark mode: ${extra.night}.` : ""}`).join("")}
- Download the photos into the project's public folder and serve them from there. If they are from FreeUI Scenes they are free under CC0.${
    wordsOnPhoto(config)
      ? `\n- The words sit on the photo in ${config.onPhoto === "light" ? "white over a dark" : "near-black over a light"} wash at ${Math.round(config.wash * 100)}% strength, darkest behind the words, so they stay readable on any part of the photo.`
      : ""
  }

Type:
- Headings: ${heading.name}${heading.kind === "serif" ? " (serif)" : ""}, weight ${config.titleWeight}, line height ${config.leading}, letter spacing ${config.tracking}em${config.uppercase ? ", uppercase" : ""}. Body: ${body.name}. Load both from Google Fonts or the framework's font loader.

Colour:
- Ground ${config.ground}, text ${config.text}, main button ${config.accent} with ${config.accentText} text. Button corners ${config.radius >= 99 ? "fully round" : `${config.radius}rem`}.

${config.motion ? "Motion: the photo settles from 105% scale and the words rise in one after another, with the ease cubic-bezier(0.22, 1, 0.36, 1). None of it when the visitor prefers reduced motion.\n\n" : ""}Here is the same hero as plain CSS, for reference. Match what it does, not its class names:

\`\`\`css
${heroCss(config)}\`\`\`
`
}
