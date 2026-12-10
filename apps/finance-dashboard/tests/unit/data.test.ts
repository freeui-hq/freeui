import { globSync, readFileSync } from "node:fs"

import { expect, test } from "vitest"

test("nothing but loadState() reads the sample, so replacing that puts your own data behind every page", () => {
  const readers = globSync("{app,components,lib}/**/*.{ts,tsx}").filter(
    (file) => !file.startsWith("lib/finance/sample/") && /from "[^"]*\/sample(\/[^"]*)?"/.test(readFileSync(file, "utf8"))
  )
  expect(readers.filter((file) => file !== "lib/data.ts")).toEqual([])
})
