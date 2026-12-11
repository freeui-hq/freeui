// Builds every project in apps/ as plain files and puts each in out/demo/<name>, where the site
// serves it as that project's live demo. Run it after `pnpm build`, which empties out/.
import { execFileSync } from "node:child_process"
import { cp, readdir, rm } from "node:fs/promises"
import path from "node:path"

const APPS = path.resolve("apps")

for (const entry of await readdir(APPS, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const app = path.join(APPS, entry.name)
  const target = path.resolve("out", "demo", entry.name)
  const pnpm = (...args) =>
    execFileSync("pnpm", args, {
      cwd: app,
      stdio: "inherit",
      env: { ...process.env, STATIC_EXPORT: "1", BASE_PATH: `/demo/${entry.name}` },
    })

  pnpm("install", "--frozen-lockfile")
  pnpm("build")
  await rm(target, { recursive: true, force: true })
  await cp(path.join(app, "out"), target, { recursive: true })
  // The router asks for the front page's data beside the folder, where Next.js does not write it.
  await cp(path.join(app, "out", "index.txt"), `${target}.txt`)
  await rm(path.join(app, "out"), { recursive: true, force: true })
  console.log(`apps/${entry.name} → /demo/${entry.name}`)
}
