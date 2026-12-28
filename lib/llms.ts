import { readFileSync } from "node:fs"
import path from "node:path"

import { registryItemUrl, siteConfig } from "@/config/site"
import { readSource, toInstalledPaths } from "@/lib/source"
import { appCommand, appDemo, apps, appSource } from "@/registry/apps"
import { getEntry, kinds, registry, type RegistryEntry } from "@/registry/catalog"
import { iconCategories, iconComponent, iconItemName, icons } from "@/registry/icons"
import { installNames, isProof, proofBlocks, recipes, type PageRecipe } from "@/registry/recipes"
import { sampleCompanies, sampleNames, samplePlaces, sampleProduct } from "@/registry/samples"

const docsUrl = (entry: RegistryEntry) =>
  `${siteConfig.url}/${kinds[entry.kind].path}/${entry.name}`

const install = (entry: RegistryEntry) => `npx shadcn@latest add ${registryItemUrl(entry.name)}`

/** Text for a line of a list, without the breaks between its paragraphs. */
const oneLine = (text: string) => text.replaceAll("\n\n", " ")

const RULES = [
  "Every item is one TypeScript file written into the project (components/ui/<name>.tsx, blocks in components/<name>.tsx). Edit it freely after install.",
  "Templates write whole pages into a Next.js App Router project (app/page.tsx, app/not-found.tsx) and install every block they use. The CLI asks before replacing an existing page.",
  "Items are styled only with shadcn/ui theme tokens (bg-background, text-foreground, bg-primary, text-muted-foreground, border-border). Keep them; never hardcode colours, so the project's theme keeps working.",
  "For a new site, start from a page recipe or a template, then make it the product's own: its copy, its proof and its look, as the rules on the generated look below say. Otherwise prefer a block for a whole section, then replace its copy. Use components inside your own layouts.",
  "Keep motion restrained: one orchestrated moment per page (for example a Text Reveal headline), plus motion that answers user actions. Do not wrap every section in Reveal.",
  "Reduced motion is handled inside each component. Do not remove those branches.",
]

/** Items whose file has no "use client", read from the files so the list stays true as items are added. */
function serverItems() {
  return registry
    .filter((entry) => entry.kind !== "template")
    .filter((entry) => !readFileSync(path.join(process.cwd(), entry.file), "utf8").trimStart().startsWith('"use client"'))
    .map((entry) => entry.title)
}

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items.join(""))

/** The rules agents get in llms.txt, the skill and the docs. */
export function agentRules() {
  return [
    ...RULES,
    `${list(serverItems())} work in React Server Components as they are. Everything else starts with "use client", so from a Server Component pass it only props that can be serialized, not functions.`,
  ]
}

const titleOf = (name: string) => getEntry(name)?.title ?? name

/** Where installed blocks load their sample photos from. */
const SAMPLE_PHOTOS = `${new URL(siteConfig.url).host}/images`

/** A search that finds the sample content a project still has to replace. */
export const sampleSearch = `grep -rnE "\\b(${sampleNames.join("|")})\\b|${SAMPLE_PHOTOS.replaceAll(".", "\\.")}" app components`

/**
 * The backgrounds and the blocks drawn on one, of which a site has one at most; the other pieces
 * marked as decoration; and the plain blocks that say the same with nothing drawn around them.
 */
function decoration() {
  const backgrounds = registry.filter((entry) => entry.kind === "motion" && entry.category === "backgrounds")
  const names = new Set(backgrounds.map((entry) => entry.name))
  const blocks = registry.filter((entry) => entry.kind === "block" && entry.uses?.some((name) => names.has(name)))
  const effects = registry.filter((entry) => entry.decorative && !names.has(entry.name))
  const plain = registry.filter((entry) => entry.kind === "block" && entry.tags?.includes("plain"))
  const titles = (entries: RegistryEntry[]) => entries.map((entry) => entry.title)
  return { backgrounds: titles(backgrounds), blocks: titles(blocks), effects: titles(effects), plain: titles(plain) }
}

const LOOK_INTRO =
  "People now recognise the page an AI writes by default: a centred headline over a glow of the brand colour, a row of logos nobody has heard of, numbers that count up, a wall of testimonials and a gradient call to action at the end, in the default font and colours. FreeUI has a block for each of those, so its defaults build that page unless you decide otherwise."

/** The blocks made around photos, by title: the ones that use Photo. */
const photoBlocks = () => registry.filter((entry) => entry.kind === "block" && entry.uses?.includes("photo")).map((entry) => entry.title)

/** Rules that keep a page from reading as generated, in llms.txt, the skill and the docs. */
export function lookRules() {
  const { backgrounds, blocks, effects, plain } = decoration()
  // Blocks that need the same thing share a clause: "Stats Row and Stats with Ticker only with figures…".
  const needs = new Map<string, string[]>()
  for (const [name, need] of Object.entries(proofBlocks)) needs.set(need, [...(needs.get(need) ?? []), titleOf(name)])
  const proof = [...needs].map(([need, titles]) => `${list(titles)} only with ${need}`)
  return [
    `Decide the look before the blocks. Set the brand's colour as --primary, with greys and corners to match, and choose a typeface for the subject; ${siteConfig.url}/themes writes the CSS and the next/font code for both. Geist, which create-next-app sets up, and the neutral shadcn/ui theme are what generated pages already wear; keep them only when they are the brand's.`,
    `Show proof only when it is real: ${proof.join("; ")}. The same goes for Hero with Grid's proof line, App Showcase's store rating and Waitlist Sign-up's count. Without the real thing, leave it out: a page with no proof reads better than one with invented proof.`,
    `Replace every sample. Blocks and templates come filled with a made-up product, ${sampleProduct}, made-up companies (${list(sampleCompanies)}), made-up places and makers (${list(samplePlaces)}), people, figures and photos that load from ${SAMPLE_PHOTOS}. None of the words may ship: put the product's own in their place, or take them out. Photos of people and the covers are samples too. The photos in ${SAMPLE_PHOTOS}/scenes are free under CC0 and may stay when they fit the site, copied into its own public folder rather than loaded from ${new URL(siteConfig.url).host}; the site's own photos are better still.`,
    `Use one decorative background on a site at most. These count: ${list(backgrounds)}, and the blocks drawn on one, ${list(blocks)}. Heroes show their glow only when you pass glow, and a block's main button is a Shine Button only when you pass shine. To end a page with nothing behind it, use Plain Call to Action, or pass aurora={false} to Call to Action with Aurora. ${list(effects)} are decoration too: add each in one place at most, if at all.`,
    `Let the product carry the page. Where a generated page puts decoration, put the product: a real screenshot in Hero with Product Showcase, its real objects in the feature illustrations. Not every heading needs centring, and not every section needs a grid of cards: ${list(plain)} say what the other blocks of their kind say, with nothing drawn around it.`,
    `Show a business that sells with pictures in photos. A restaurant, a stay, a home for sale or a maker needs its own photos, and the blocks with photos (${list(photoBlocks())}) are made for them. Until it has its own, the CC0 sets at ${siteConfig.url}/scenes are one art direction each across every shape a page needs, in looks from film-grain hospitality to flash-lit studio colour, neon nights and abstract glass; use one set per site. Each set's page has a prompt that says where each photo goes, and ${siteConfig.url}/scenes/hero-builder composes a first screen from one and writes it as plain HTML, React, Vue or Svelte. A gradient, a glow or a stock photo of a laptop in a photo's place reads as generated. Give a full-bleed photo a night version for dark mode rather than darkening it, and keep a calm third of it for the words.`,
    "Write about this product only: what it does, for whom, and what changes for them. Leave out the words generated pages are full of (seamless, supercharge, unlock, elevate, effortless, next-level, all-in-one) and claims nobody can check (trusted by thousands, loved by teams everywhere).",
  ]
}

/** The checks an agent runs before it says the page is done. */
export function lookChecks() {
  return [
    `Search for samples you have not replaced, and replace or delete everything it finds: \`${sampleSearch}\`. Add src if your code lives there.`,
    "Check that every logo, figure, quote, face and name on the page is real. Take out what is not.",
    "Count the decorative backgrounds and glows across the site: one at most.",
  ]
}

function generatedLook() {
  return [
    LOOK_INTRO,
    "",
    ...lookRules().map((rule) => `- ${rule}`),
    "",
    "Before you finish:",
    "",
    ...lookChecks().map((check, index) => `${index + 1}. ${check}`),
  ].join("\n")
}

function catalogue(kind: RegistryEntry["kind"]) {
  const categories = kinds[kind].categories
  return categories
    .map((category) => {
      const items = registry.filter((e) => e.kind === kind && e.category === category.id)
      if (!items.length) return null
      return [
        `### ${category.title}`,
        "",
        ...items.map(
          (e) => `- [${e.title}](${docsUrl(e)}): ${e.description} When to use: ${oneLine(e.whenToUse)} Install: \`${install(e)}\``
        ),
      ].join("\n")
    })
    .filter(Boolean)
    .join("\n\n")
}

const MOTION_INTRO =
  "Motion items install like components, into components/ui/<name>.tsx. They move what you put in them, or they are the moving part: scroll, text, pointer, layout, loops and backgrounds."

/** Every icon by category: install names only, because there are many and each works the same way. */
function iconCatalogue() {
  return [
    `Animated icons: Lucide's shapes, each with its own motion. Install one with \`npx shadcn@latest add ${registryItemUrl("<name>-icon")}\`; it lands in components/ui/<name>-icon.tsx and exports <Name>Icon, such as \`import { ${iconComponent(icons[0]!)} } from "@/components/ui/${iconItemName(icons[0]!)}"\`. Inside a link or button it plays when that is hovered or focused; \`trigger="loop"\` plays it over and over, and \`animate\` plays it while true. It takes size and strokeWidth like a Lucide icon, so it can replace one.`,
    "",
    ...iconCategories
      .map((category) => {
        const names = icons.filter((icon) => icon.category === category.id).map(iconItemName)
        return names.length ? `- ${category.title}: ${names.map((name) => `\`${name}\``).join(", ")}` : null
      })
      .filter(Boolean),
  ].join("\n")
}

const RECIPES_INTRO =
  "Pages made of blocks, top to bottom. Install the blocks, put them in the page in this order with the props the recipe gives, and change the copy through their props. A proof block, marked with what it needs, goes in only when you have the real thing; otherwise leave it out. When the navigation links to a section, wrap that block in an element with the id. A page is a Server Component, so functions such as onSubscribe or onVerify come from a client component that renders the block, or are Server Actions."

/** A block in a recipe's list: its name, the props this page sets and, for proof, what it needs. */
function recipeBlock(recipe: PageRecipe, name: string) {
  const props = recipe.props?.[name]
  const needs = proofBlocks[name]
  return `\`${name}\`${props ? ` with \`${props}\`` : ""}${needs ? ` (proof: only with ${needs})` : ""}`
}

function pageRecipes() {
  return recipes
    .map((recipe) => {
      const proof = recipe.blocks.filter(isProof)
      return [
        `### ${recipe.title}`,
        "",
        recipe.description,
        "",
        `- Blocks, top to bottom: ${recipe.blocks.map((name) => recipeBlock(recipe, name)).join(", ")}`,
        ...(recipe.components
          ? [`- Components with them: ${recipe.components.map((name) => `\`${name}\``).join(", ")}`]
          : []),
        `- Install them: \`npx shadcn@latest add ${installNames(recipe).map(registryItemUrl).join(" ")}\``,
        ...(proof.length
          ? [`- The proof, once you have the real thing: \`npx shadcn@latest add ${proof.map(registryItemUrl).join(" ")}\``]
          : []),
        ...(recipe.template
          ? [`- Or start from the \`${recipe.template}\` template: \`npx shadcn@latest add ${registryItemUrl(recipe.template)}\``]
          : []),
        `- First: ${recipe.notes}`,
      ].join("\n")
    })
    .join("\n\n")
}

/** Starter apps: projects to start a new app from, rather than items to add to one. */
function wholeApps() {
  return [
    "Projects of their own, started with one command instead of installed into a project you have.",
    "",
    ...apps.map(
      (app) =>
        `- [${app.title}](${siteConfig.url}${appDemo(app)}): ${app.description} When to use: ${app.whenToUse} Start: \`${appCommand(app)}\`. Source: ${appSource(app)}`
    ),
  ].join("\n")
}

/** Install names first: an agent with this file in context needs the name to run the CLI. */
function skillCatalogue(kind: RegistryEntry["kind"]) {
  return kinds[kind].categories
    .map((category) => {
      const items = registry.filter((e) => e.kind === kind && e.category === category.id)
      if (!items.length) return null
      return [
        `### ${category.title}`,
        "",
        ...items.map((e) => `- \`${e.name}\` (${e.title}): ${e.description} When to use: ${oneLine(e.whenToUse)}`),
      ].join("\n")
    })
    .filter(Boolean)
    .join("\n\n")
}

/** The Claude Code skill that installing `freeui-skill` writes to .claude/skills/freeui/SKILL.md. */
export function agentSkill() {
  return [
    "---",
    "name: freeui",
    "description: Build pages and UI with FreeUI, a free MIT-licensed library of animated React components, page sections (blocks) and whole-site templates for Next.js, Tailwind CSS v4 and shadcn/ui. Use when the user asks for a landing page, a marketing site, a section such as a hero, pricing table or FAQ, a dashboard, a part of an app such as a dialog, a filter bar, a calendar or an approval page, animated or polished UI, or mentions FreeUI.",
    "---",
    "",
    `# ${siteConfig.name}`,
    "",
    "FreeUI items are source files that the shadcn CLI writes into the project. They are styled only with shadcn theme tokens, so they follow the project's theme, and they are free under the MIT license, blocks and templates included.",
    "",
    "## Install",
    "",
    "1. The project needs React 19, Tailwind CSS v4 and shadcn/ui. If it has no `components.json`, run `npx shadcn@latest init` first. In a new Next.js app, check `app/globals.css` afterwards: if it has `--font-sans: var(--font-sans)`, rename `--font-geist-sans` to `--font-sans` in `app/layout.tsx`, or every page falls back to a serif face.",
    `2. Install by name: \`npx shadcn@latest add ${registryItemUrl("<name>")}\`, with a name from the lists below. One command takes several URLs.`,
    "3. Components land in `components/ui/<name>.tsx` and blocks in `components/<name>.tsx`. Blocks install the components they use. Templates write whole pages such as `app/page.tsx`; the CLI asks before it replaces a file.",
    "",
    "## Rules",
    "",
    ...agentRules().map((rule) => `- ${rule}`),
    "",
    "## Avoid the generated look",
    "",
    generatedLook(),
    "",
    "## Page recipes",
    "",
    RECIPES_INTRO,
    "",
    pageRecipes(),
    "",
    "## Starter apps",
    "",
    wholeApps(),
    "",
    "## Templates",
    "",
    skillCatalogue("template"),
    "",
    "## Icons",
    "",
    iconCatalogue(),
    "",
    "## Blocks",
    "",
    skillCatalogue("block"),
    "",
    "## Components",
    "",
    skillCatalogue("component"),
    "",
    "## Motion",
    "",
    MOTION_INTRO,
    "",
    skillCatalogue("motion"),
    "",
    "## More",
    "",
    `- Each item's page: ${siteConfig.url}/components/<name>, ${siteConfig.url}/motion/<name>, ${siteConfig.url}/blocks/<name> or ${siteConfig.url}/templates/<name>.`,
    `- Props, examples and the full source of every item in one file: ${siteConfig.url}/llms-full.txt`,
    `- To update this skill, run \`npx shadcn@latest add ${registryItemUrl("freeui-skill")}\` again.`,
    "",
  ].join("\n")
}

export function llmsIndex() {
  return [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "FreeUI items are shadcn-compatible registry items for React 19, Tailwind CSS v4 and Motion. Everything is free under the MIT license, including blocks.",
    "",
    "## Install",
    "",
    "- Prerequisite: a React project with Tailwind CSS v4 and shadcn/ui initialised (`npx shadcn@latest init`). In a new Next.js app, if `app/globals.css` then has `--font-sans: var(--font-sans)`, rename `--font-geist-sans` to `--font-sans` in `app/layout.tsx`, or every page falls back to a serif face.",
    "- Install any item: `npx shadcn@latest add <url>` with the URL listed next to it below.",
    `- Optional namespace: \`npx shadcn@latest registry add ${siteConfig.namespace}=${siteConfig.url}/r/{name}.json\`, then \`npx shadcn@latest add ${siteConfig.namespace}/<name>\`.`,
    `- Every item as JSON: ${siteConfig.url}/r/registry.json`,
    `- Full source of every item in one file: ${siteConfig.url}/llms-full.txt`,
    `- Claude Code skill that knows every item: \`npx shadcn@latest add ${registryItemUrl("freeui-skill")}\` writes .claude/skills/freeui/SKILL.md.`,
    `- For an app whose model answers with UI, FreeUI for OpenUI: \`npx shadcn@latest add ${registryItemUrl("openui")}\` writes components/openui.tsx, the system prompt in lib/openui-prompt.ts and the components both use. How to use it: ${siteConfig.url}/docs/openui`,
    "",
    "## Rules for agents",
    "",
    ...agentRules().map((rule) => `- ${rule}`),
    "",
    "## Avoid the generated look",
    "",
    generatedLook(),
    "",
    "## Page recipes",
    "",
    RECIPES_INTRO,
    "",
    pageRecipes(),
    "",
    "## Components",
    "",
    catalogue("component"),
    "",
    "## Motion",
    "",
    MOTION_INTRO,
    "",
    catalogue("motion"),
    "",
    "## Icons",
    "",
    iconCatalogue(),
    "",
    "## Blocks",
    "",
    catalogue("block"),
    "",
    "## Templates",
    "",
    catalogue("template"),
    "",
    "## Starter apps",
    "",
    wholeApps(),
    "",
  ].join("\n")
}

export async function llmsFull() {
  const parts: string[] = [llmsIndex(), "", "---", "", "# Full source", ""]
  for (const entry of registry) {
    const files = entry.pages ?? [{ path: entry.file, target: "" }]
    const [example, ...sources] = await Promise.all([
      readSource(entry.example),
      ...files.map((file) => readSource(file.path)),
    ])
    parts.push(
      `## ${entry.title} (\`${entry.name}\`, ${entry.kind})`,
      "",
      entry.description,
      "",
      `When to use: ${entry.whenToUse}`,
      "",
      `Install: \`${install(entry)}\``,
      entry.dependencies?.length ? `npm dependencies: ${entry.dependencies.join(", ")}` : "npm dependencies: none",
      entry.uses?.length ? `Uses FreeUI items: ${entry.uses.join(", ")}` : "",
      "",
      ...(entry.props?.length
        ? [
            "Props:",
            ...entry.props.map(
              (p) => `- \`${p.name}\` (${p.type}${p.default ? `, default ${p.default}` : ""}): ${p.description}`
            ),
            "",
          ]
        : []),
      ...(entry.usage ? ["### In an app", "", "```tsx", entry.usage, "```", ""] : []),
      "### Example",
      "",
      "```tsx",
      toInstalledPaths(example).trimEnd(),
      "```",
      "",
      ...files.flatMap((file, index) => [
        file.target ? `### Source: ${file.target}` : "### Source",
        "",
        "```tsx",
        toInstalledPaths(sources[index]!).trimEnd(),
        "```",
        "",
      ])
    )
  }
  return parts.join("\n")
}
