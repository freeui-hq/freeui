/**
 * Rewrites the "What's inside" lists in README.md and README.zh-CN.md from registry/catalog.ts,
 * in catalogue order. Run `pnpm readme` after adding an item.
 */
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { registry, type ItemKind } from "../registry/catalog"
import { icons } from "../registry/icons"

const ROOT = process.cwd()
const titles = (kind: ItemKind) => registry.filter((entry) => entry.kind === kind).map((entry) => entry.title)

const lines = {
  "README.md": {
    "**Templates:**": `**Templates:** ${titles("template").join(", ")}. One command writes the pages and installs every block they use.`,
    "**Blocks:**": `**Blocks:** ${titles("block").join(", ")}.`,
    "**Components:**": `**Components:** ${titles("component").join(", ")}.`,
    "**Motion:**": `**Motion:** ${titles("motion").join(", ")}.`,
    "**Icons:**": `**Icons:** ${icons.length} animated icons from Lucide's shapes: ${icons.map((icon) => icon.title).join(", ")}.`,
  },
  "README.zh-CN.md": {
    "**模板**：": `**模板**：${titles("template").join("、")}。一条命令写好页面，并装好用到的全部区块。`,
    "**区块**：": `**区块**：${titles("block").join("、")}。`,
    "**组件**：": `**组件**：${titles("component").join("、")}。`,
    "**动效**：": `**动效**：${titles("motion").join("、")}。`,
    "**图标**：": `**图标**：${icons.length} 个会动的图标，形状来自 Lucide：${icons.map((icon) => icon.title).join("、")}。`,
  },
}

async function main() {
  for (const [file, replacements] of Object.entries(lines)) {
    const target = path.join(ROOT, file)
    let text = await readFile(target, "utf8")
    for (const [start, line] of Object.entries(replacements)) {
      const pattern = new RegExp(`^${start.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}.*$`, "m")
      if (!pattern.test(text)) throw new Error(`${file}: no line starts with ${start}`)
      text = text.replace(pattern, line)
    }
    await writeFile(target, text)
    console.log(`${file}: ${Object.keys(replacements).length} lists updated`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
