/**
 * Builds the registry from registry/catalog.ts.
 *
 *   pnpm registry:build          → registry.json + __registry__/demos.tsx, then `shadcn build` → public/r/*.json
 *   REGISTRY_URL=http://localhost:3000 pnpm registry:build   → dependency URLs point at a local server
 *
 * It also checks every entry before writing anything: files exist, npm imports are declared,
 * and imports of other FreeUI items are listed in `uses`.
 *
 * Templates import blocks as `@/registry/freeui/blocks/<name>`, like the demos do. Blocks install
 * to `components/<name>.tsx`, so the files a template writes into the app are copies in
 * __registry__/templates/ whose imports read `@/registry/freeui/components/<name>`, which the
 * shadcn CLI rewrites to the project's components alias. A template's files may also import each
 * other as `@/registry/freeui/templates/<template>/<file>`. The copies import the file's target
 * instead, such as `@/app/dashboard/data`.
 */
import { existsSync, readFileSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { siteConfig } from "../config/site"
import { agentSkill } from "../lib/llms"
import { importPath, withTemplateImports } from "../lib/source"
import { registry, type RegistryEntry } from "../registry/catalog"
import { recipes } from "../registry/recipes"

const ROOT = process.cwd()
const BASE_URL = (process.env.REGISTRY_URL ?? siteConfig.url).replace(/\/$/, "")

// Packages every FreeUI user already has through React and shadcn/ui.
const IMPLICIT_PACKAGES = new Set(["react", "react-dom", "clsx", "tailwind-merge"])
// Templates write into a Next.js app, so they may also import from next.
const TEMPLATE_PACKAGES = new Set([...IMPLICIT_PACKAGES, "next"])

const itemUrl = (name: string) => `${BASE_URL}/r/${name}.json`

function importsOf(source: string) {
  const specifiers = new Set<string>()
  // Imports and re-exports with from, and imports for side effects, start a line; dynamic imports
  // can sit anywhere. The anchors keep words in copy and code samples, such as "nothing to import",
  // from reading as imports.
  const pattern =
    /^\s*(?:import|export)\b[^"']*?from\s*["']([^"']+)["']|^\s*import\s*["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm
  for (const match of source.matchAll(pattern)) {
    specifiers.add((match[1] ?? match[2] ?? match[3])!)
  }
  return [...specifiers]
}

function packageName(specifier: string) {
  if (specifier.startsWith("@")) return specifier.split("/").slice(0, 2).join("/")
  return specifier.split("/")[0]!
}

/** What an example installs with it: its own item and every other FreeUI item it imports. */
function exampleDependencies(entry: RegistryEntry) {
  const imported = importsOf(readFileSync(path.join(ROOT, entry.example), "utf8"))
    .map((specifier) => specifier.match(/^@\/registry\/freeui\/(?:ui|blocks)\/([a-z0-9-]+)$/)?.[1])
    .filter((name) => name !== undefined)
  return [...new Set([entry.name, ...imported])].map(itemUrl)
}

const sourceFiles = (entry: RegistryEntry) => entry.pages?.map((page) => page.path) ?? [entry.file]

const installCopy = (entry: RegistryEntry, file: string) =>
  `__registry__/templates/${entry.name}/${path.basename(file)}`

async function check(entry: RegistryEntry, names: Set<string>) {
  const problems: string[] = []
  if (entry.kind === "template" && !entry.pages?.length) problems.push("templates need pages")
  // Install copies are named by file name, so two pages with one name would overwrite each other.
  const copyNames = new Map<string, string>()
  for (const page of entry.pages ?? []) {
    const name = path.basename(page.path)
    const other = copyNames.get(name)
    if (other) problems.push(`pages ${other} and ${page.path} share the file name ${name}; give each a unique one`)
    copyNames.set(name, page.path)
  }
  if (entry.kind !== "template" && entry.pages) problems.push("only templates have pages")
  for (const file of [...sourceFiles(entry), entry.example]) {
    if (!existsSync(path.join(ROOT, file))) problems.push(`missing file ${file}`)
  }
  if (problems.length) return problems

  const sources = await Promise.all(sourceFiles(entry).map((file) => readFile(path.join(ROOT, file), "utf8")))
  const source = sources.join("\n")
  const declared = new Set(entry.dependencies ?? [])
  const uses = new Set(entry.uses ?? [])

  for (const specifier of importsOf(source)) {
    if (specifier.startsWith(".")) {
      problems.push(`relative import "${specifier}" breaks after install; use an @/ alias`)
      continue
    }
    // Built into Node: never an npm dependency. Code samples in template pages mention them too.
    if (specifier === "@/lib/utils" || specifier.startsWith("node:")) continue
    // The CLI rewrites a block path for templates only (see installCopy); anywhere else it would
    // point at a file that does not exist after install.
    if (entry.kind !== "template" && specifier.startsWith("@/registry/freeui/blocks/")) {
      problems.push(`imports the block "${specifier}"; only templates may import blocks`)
      continue
    }
    if (specifier.startsWith("@/registry/freeui/templates/")) {
      if (!entry.pages?.some((page) => importPath(page.path) === specifier)) {
        problems.push(`imports "${specifier}"; templates may import only files listed in their own pages`)
      }
      continue
    }
    const item = specifier.match(/^@\/registry\/freeui\/(?:ui|blocks)\/([a-z0-9-]+)$/)?.[1]
    if (item) {
      if (!names.has(item)) problems.push(`imports unknown item "${item}"`)
      else if (!uses.has(item)) problems.push(`imports "${item}" but does not list it in uses`)
      continue
    }
    if (specifier.startsWith("@/")) {
      problems.push(`import "${specifier}" is not part of the registry`)
      continue
    }
    const pkg = packageName(specifier)
    const implicit = entry.kind === "template" ? TEMPLATE_PACKAGES : IMPLICIT_PACKAGES
    if (!implicit.has(pkg) && !declared.has(pkg)) {
      problems.push(`imports "${pkg}" but does not list it in dependencies`)
    }
  }
  for (const item of uses) {
    if (!source.includes(`@/registry/freeui/ui/${item}"`) && !source.includes(`@/registry/freeui/blocks/${item}"`)) {
      problems.push(`lists "${item}" in uses but never imports it`)
    }
  }
  return problems
}

const DOCS_PATH = { component: "components", block: "blocks", template: "templates" } as const

function filesOf(entry: RegistryEntry) {
  if (entry.kind === "template") {
    return entry.pages!.map((page) => ({ path: installCopy(entry, page.path), type: "registry:page", target: page.target }))
  }
  return [{ path: entry.file, type: entry.kind === "block" ? "registry:component" : "registry:ui" }]
}

function toRegistryItems(entry: RegistryEntry) {
  const docsPath = DOCS_PATH[entry.kind]
  return [
    {
      name: entry.name,
      type: entry.kind === "component" ? "registry:ui" : "registry:block",
      title: entry.title,
      description: entry.description,
      author: "FreeUI contributors",
      dependencies: entry.dependencies ?? [],
      registryDependencies: (entry.uses ?? []).map(itemUrl),
      files: filesOf(entry),
      categories: [entry.category],
      meta: {
        kind: entry.kind,
        whenToUse: entry.whenToUse,
        tags: entry.tags ?? [],
        docs: `${siteConfig.url}/${docsPath}/${entry.name}`,
      },
    },
    // A template's example renders its pages, which an install writes as routes, so its imports
    // cannot resolve in an app. Installing the template is the example; the docs still show it.
    ...(entry.kind === "template"
      ? []
      : [
          {
            name: `${entry.name}-demo`,
            type: "registry:example",
            title: `${entry.title} example`,
            description: `How to use ${entry.title}.`,
            registryDependencies: exampleDependencies(entry),
            files: [{ path: entry.example, type: "registry:example" }],
            categories: [entry.category],
          },
        ]),
  ]
}

async function main() {
  const names = new Set<string>()
  for (const entry of registry) {
    if (names.has(entry.name)) throw new Error(`Duplicate registry name "${entry.name}"`)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.name)) throw new Error(`"${entry.name}" is not kebab-case`)
    names.add(entry.name)
  }

  const failures: string[] = []
  for (const entry of registry) {
    for (const problem of await check(entry, names)) failures.push(`  ${entry.name}: ${problem}`)
  }
  const kindOf = (name: string) => registry.find((entry) => entry.name === name)?.kind
  for (const recipe of recipes) {
    for (const name of recipe.blocks) {
      if (kindOf(name) !== "block") failures.push(`  recipe ${recipe.id}: "${name}" is not a block`)
    }
    for (const name of recipe.components ?? []) {
      if (kindOf(name) !== "component") failures.push(`  recipe ${recipe.id}: "${name}" is not a component`)
    }
    if (recipe.template && kindOf(recipe.template) !== "template") {
      failures.push(`  recipe ${recipe.id}: "${recipe.template}" is not a template`)
    }
  }
  if (failures.length) {
    console.error(`Registry check failed:\n${failures.join("\n")}`)
    process.exit(1)
  }

  for (const entry of registry.filter((e) => e.kind === "template")) {
    for (const page of entry.pages!) {
      const source = await readFile(path.join(ROOT, page.path), "utf8")
      const copy = path.join(ROOT, installCopy(entry, page.path))
      await mkdir(path.dirname(copy), { recursive: true })
      await writeFile(
        copy,
        withTemplateImports(source).replaceAll("@/registry/freeui/blocks/", "@/registry/freeui/components/")
      )
    }
  }

  // The agent skill is generated from the catalogue, so it lists every item as of this build.
  const skillFile = "__registry__/skill/SKILL.md"
  await mkdir(path.join(ROOT, path.dirname(skillFile)), { recursive: true })
  await writeFile(path.join(ROOT, skillFile), agentSkill())
  const skillItem = {
    name: "freeui-skill",
    type: "registry:file",
    title: "FreeUI agent skill",
    description: "A Claude Code skill that knows every FreeUI item, when to use it, and how to install and combine them.",
    author: "FreeUI contributors",
    files: [{ path: skillFile, type: "registry:file", target: "~/.claude/skills/freeui/SKILL.md" }],
    categories: ["agents"],
    meta: { kind: "skill", docs: `${siteConfig.url}/docs#ai` },
  }

  const manifest = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "freeui",
    homepage: siteConfig.url,
    items: [...registry.flatMap(toRegistryItems), skillItem],
  }
  await writeFile(path.join(ROOT, "registry.json"), `${JSON.stringify(manifest, null, 2)}\n`)

  const demos = [
    "// Generated by scripts/build-registry.ts. Do not edit by hand.",
    'import dynamic from "next/dynamic"',
    'import type { ComponentType } from "react"',
    "",
    "export const demos: Record<string, ComponentType> = {",
    ...registry.map(
      (entry) => `  "${entry.name}": dynamic(() => import("@/${entry.example.replace(/\.tsx$/, "")}")),`
    ),
    "}",
    "",
  ].join("\n")
  await mkdir(path.join(ROOT, "__registry__"), { recursive: true })
  await writeFile(path.join(ROOT, "__registry__/demos.tsx"), demos)

  const counts = registry.reduce<Record<string, number>>((acc, e) => ({ ...acc, [e.kind]: (acc[e.kind] ?? 0) + 1 }), {})
  console.log(
    `registry.json: ${counts.component ?? 0} components, ${counts.block ?? 0} blocks, ${counts.template ?? 0} templates (dependency base ${BASE_URL})`
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
