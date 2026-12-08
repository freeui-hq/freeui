import { registryItemUrl, siteConfig } from "@/config/site"
import { readSource, toInstalledPaths } from "@/lib/source"
import { kinds, registry, type RegistryEntry } from "@/registry/catalog"

const docsUrl = (entry: RegistryEntry) =>
  `${siteConfig.url}/${kinds[entry.kind].path}/${entry.name}`

const install = (entry: RegistryEntry) => `npx shadcn@latest add ${registryItemUrl(entry.name)}`

export const AGENT_RULES = [
  "Every item is one TypeScript file written into the project (components/ui/<name>.tsx, blocks in components/<name>.tsx). Edit it freely after install.",
  "Templates write whole pages into a Next.js App Router project (app/page.tsx, app/not-found.tsx) and install every block they use. The CLI asks before replacing an existing page.",
  "Items are styled only with shadcn/ui theme tokens (bg-background, text-foreground, bg-primary, text-muted-foreground, border-border). Keep them; never hardcode colours, so the project's theme keeps working.",
  "For a new site, start from a template and replace its copy. Otherwise prefer a block for a whole section, then replace its copy. Use components inside your own layouts.",
  "Keep motion restrained: one orchestrated moment per page (for example a Text Reveal headline), plus motion that answers user actions. Do not wrap every section in Reveal.",
  "Reduced motion is handled inside each component. Do not remove those branches.",
  "Shine Button, Marquee, Aurora Background and Grid Background have no client hooks and work in React Server Components. The rest start with \"use client\".",
]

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
          (e) => `- [${e.title}](${docsUrl(e)}): ${e.description} When to use: ${e.whenToUse} Install: \`${install(e)}\``
        ),
      ].join("\n")
    })
    .filter(Boolean)
    .join("\n\n")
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
    "",
    "## Rules for agents",
    "",
    ...AGENT_RULES.map((rule) => `- ${rule}`),
    "",
    "## Components",
    "",
    catalogue("component"),
    "",
    "## Blocks",
    "",
    catalogue("block"),
    "",
    "## Templates",
    "",
    catalogue("template"),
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
