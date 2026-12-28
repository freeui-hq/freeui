/** Templates shown on the home page, chosen to look unlike each other. */
export const showcaseTemplates = ["agent-console", "saas-landing", "ai-chat", "studio", "docs-site", "stay"]

/** Scenes photo sets shown on the home page. Each needs a first photo with a night version. */
export const showcaseSets = ["desert-modern", "alpine", "liquid-chrome", "colour-studio", "pine-cabins"]

/** Every template has a picture at two widths. After a change to one, run `pnpm build && pnpm shots`. */
export const shotWidths = [1280, 2560] as const
export const templateShot = (name: string, dark = false, width: (typeof shotWidths)[number] = 1280) =>
  `/images/templates/${name}${dark ? "-dark" : ""}${width === 1280 ? "" : `-${width}`}.webp`
export const templateShotSet = (name: string, dark = false) => shotWidths.map((width) => `${templateShot(name, dark, width)} ${width}w`).join(", ")
