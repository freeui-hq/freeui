import { readFile } from "node:fs/promises"
import path from "node:path"

import { siteConfig } from "@/config/site"
import { getEntries } from "@/registry/catalog"

/** Read a catalogue file. Every one lives under registry/, so the read is scoped there for output tracing. */
export function readSource(file: string) {
  const relative = file.replace(/^registry\//, "")
  return readFile(path.join(process.cwd(), "registry", relative), "utf8")
}

/** How code imports a file through the `@/` alias: its path from the root, without the extension. */
export const importPath = (file: string) => `@/${file.replace(/\.tsx?$/, "")}`

/**
 * A template's files import each other by their path in the registry. Installed, each file sits at
 * its target, so the import names the target instead, such as `@/app/dashboard/data`.
 */
export function withTemplateImports(code: string) {
  const pages = getEntries("template").flatMap((entry) => entry.pages ?? [])
  return code.replace(
    /(["'])(@\/registry\/freeui\/templates\/[^"']+)\1/g,
    (match, quote: string, specifier: string) => {
      const imported = pages.find((page) => importPath(page.path) === specifier)
      return imported ? quote + importPath(imported.target) + quote : match
    }
  )
}

/**
 * Sample photos live in public/images, and sources load them from the root so this site and its
 * tests serve them locally. Installed code has no such folder, so it loads them from `origin`.
 */
export function withImageOrigin(code: string, origin: string = siteConfig.url) {
  return code.replace(/(["'`(])\/images\//g, `$1${origin.replace(/\/$/, "")}/images/`)
}

/** Show code as users get it after `shadcn add`: their import paths, and photos loaded from this site. */
export function toInstalledPaths(code: string) {
  return withTemplateImports(withImageOrigin(code))
    .replace(/@\/registry\/freeui\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/freeui\/blocks\//g, "@/components/")
}

/** Where the CLI writes a file. Template pages land in app/ (see each page's target in the catalogue). */
export function installedPath(file: string, kind: "component" | "block" | "template") {
  const base = path.basename(file)
  if (kind === "template") return `app/${base}`
  return kind === "block" ? `components/${base}` : `components/ui/${base}`
}
