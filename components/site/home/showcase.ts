/** Templates shown on the home page, chosen to look unlike each other. */
export const showcaseTemplates = ["agent-console", "saas-landing", "ai-chat", "studio", "docs-site", "stay"]

/** Scenes photo sets shown on the home page. Each needs a first photo with a night version. */
export const showcaseSets = ["desert-modern", "alpine", "liquid-chrome", "colour-studio", "pine-cabins"]

/** Every template has a picture. After a change to one, run `pnpm build && pnpm shots`. */
export const templateShot = (name: string, dark = false) => `/images/templates/${name}${dark ? "-dark" : ""}.webp`
