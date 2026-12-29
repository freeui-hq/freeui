import { defineConfig, devices } from "@playwright/test"

// Visual check: every preview page in Chromium, light and dark, with motion reduced.
// Baselines are committed for Linux only (CI renders them); see .github/workflows/visual-baselines.yml.
// A page with no baseline yet passes and its screenshot is written locally, so new items never
// block CI. The reduced-motion check runs once, in the light project. Run `pnpm build && pnpm visual`.
// Each checkout gets its own port, so parallel worktrees never test each other's build.
const PORT = 3300 + (Array.from(process.cwd()).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7) % 600)

export default defineConfig({
  testDir: "tests",
  snapshotPathTemplate: "tests/visual-baselines/{platform}/{projectName}/{arg}{ext}",
  outputDir: "test-results",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "visual-report" }]] : "list",
  updateSnapshots: "missing",
  expect: {
    // Two renders on Linux come out the same almost to the pixel, so the tolerance is small. Playwright's
    // default threshold (0.2) lets a whole page change its shade of near-black without failing.
    toHaveScreenshot: { threshold: 0.02, maxDiffPixelRatio: 0.002, animations: "disabled", caret: "hide" },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    reducedMotion: "reduce",
  },
  projects: [
    { name: "light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "dark", testMatch: "visual.spec.ts", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
  ],
  webServer: {
    command: `node scripts/serve-out.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
  },
})
