import { readFileSync } from "node:fs"
import path from "node:path"

import { registryItemUrl, siteConfig } from "@/config/site"
import { readSource, toInstalledPaths } from "@/lib/source"
import { appCommand, appDemo, apps, appSource } from "@/registry/apps"
import { kinds, registry, type RegistryEntry } from "@/registry/catalog"
import { iconCategories, iconComponent, iconItemName, icons } from "@/registry/icons"
import { recipes } from "@/registry/recipes"

const docsUrl = (entry: RegistryEntry) =>
  `${siteConfig.url}/${kinds[entry.kind].path}/${entry.name}`

const install = (entry: RegistryEntry) => `npx shadcn@latest add ${registryItemUrl(entry.name)}`

/** Text for a line of a list, without the breaks between its paragraphs. */
const oneLine = (text: string) => text.replaceAll("\n\n", " ")

const RULES = [
  "Every item is one TypeScript file written into the project (components/ui/<name>.tsx, blocks in components/<name>.tsx). Edit it freely after install.",
  "Templates write whole pages into a Next.js App Router project (app/page.tsx, app/not-found.tsx) and install every block they use. The CLI asks before replacing an existing page.",
  "Items are styled only with shadcn/ui theme tokens (bg-background, text-foreground, bg-primary, text-muted-foreground, border-border). Keep them; never hardcode colours, so the project's theme keeps working.",
  "For a new site, start from a template and replace its copy. Otherwise prefer a block for a whole section, then replace its copy. Use components inside your own layouts.",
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
  "Pages made of blocks, top to bottom. Install the blocks, put them in the page in this order, and change the copy through their props. When the navigation links to a section, wrap that block in an element with the id. A page is a Server Component, so functions such as onSubscribe or onVerify come from a client component that renders the block, or are Server Actions."

function pageRecipes() {
  return recipes
    .map((recipe) =>
      [
        `### ${recipe.title}`,
        "",
        recipe.description,
        "",
        `- Blocks, top to bottom: ${recipe.blocks.map((name) => `\`${name}\``).join(", ")}`,
        ...(recipe.components
          ? [`- Components with them: ${recipe.components.map((name) => `\`${name}\``).join(", ")}`]
          : []),
        `- Install them: \`npx shadcn@latest add ${[...recipe.blocks, ...(recipe.components ?? [])].map(registryItemUrl).join(" ")}\``,
        ...(recipe.template
          ? [`- Or start from the \`${recipe.template}\` template: \`npx shadcn@latest add ${registryItemUrl(recipe.template)}\``]
          : []),
        `- First: ${recipe.notes}`,
      ].join("\n")
    )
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
    "1. The project needs React 19, Tailwind CSS v4 and shadcn/ui. If it has no `components.json`, run `npx shadcn@latest init` first.",
    `2. Install by name: \`npx shadcn@latest add ${registryItemUrl("<name>")}\`, with a name from the lists below. One command takes several URLs.`,
    "3. Components land in `components/ui/<name>.tsx` and blocks in `components/<name>.tsx`. Blocks install the components they use. Templates write whole pages such as `app/page.tsx`; the CLI asks before it replaces a file.",
    "",
    "## Rules",
    "",
    ...agentRules().map((rule) => `- ${rule}`),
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
    "- Prerequisite: a React project with Tailwind CSS v4 and shadcn/ui initialised (`npx shadcn@latest init`).",
    "- Install any item: `npx shadcn@latest add <url>` with the URL listed next to it below.",
    `- Optional namespace: \`npx shadcn@latest registry add ${siteConfig.namespace}=${siteConfig.url}/r/{name}.json\`, then \`npx shadcn@latest add ${siteConfig.namespace}/<name>\`.`,
    `- Every item as JSON: ${siteConfig.url}/r/registry.json`,
    `- Full source of every item in one file: ${siteConfig.url}/llms-full.txt`,
    `- Claude Code skill that knows every item: \`npx shadcn@latest add ${registryItemUrl("freeui-skill")}\` writes .claude/skills/freeui/SKILL.md.`,
    "",
    "## Rules for agents",
    "",
    ...agentRules().map((rule) => `- ${rule}`),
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
