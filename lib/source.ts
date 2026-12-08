import { readFile } from "node:fs/promises"
import path from "node:path"

/** Read a catalogue file. Every one lives under registry/, so the read is scoped there for output tracing. */
export function readSource(file: string) {
  const relative = file.replace(/^registry\//, "")
  return readFile(path.join(process.cwd(), "registry", relative), "utf8")
}

/** Show code with the import paths users get after `shadcn add`, not our repo's paths. */
export function toInstalledPaths(code: string) {
  return code
    .replace(/@\/registry\/freeui\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/freeui\/blocks\//g, "@/components/")
}

export function installedPath(file: string, kind: "component" | "block") {
  const base = path.basename(file)
  return kind === "block" ? `components/${base}` : `components/ui/${base}`
}
