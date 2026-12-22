/** Templates shown on the home page, chosen to look unlike each other. After a change here, or to one of them, run `pnpm build && pnpm shots`. */
export const showcaseTemplates = ["restaurant", "agent-console", "outdoor-shop", "studio", "saas-landing", "stay"]

/** Scenes photo sets shown on the home page. Each needs a 9:16 photo. */
export const showcaseSets = ["desert-modern", "liquid-chrome", "good-dog", "night-city", "paper-craft", "tropical-resort"]

export const templateShot = (name: string, dark = false) => `/images/templates/${name}${dark ? "-dark" : ""}.webp`
