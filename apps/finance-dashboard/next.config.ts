import type { NextConfig } from "next"

/**
 * `STATIC_EXPORT=1 pnpm build` writes the app to out/ as plain files for any static host, under
 * BASE_PATH if one is set. Everything works that way too: the data lives in the browser.
 */
const isExport = process.env.STATIC_EXPORT === "1"

const nextConfig: NextConfig = {
  reactCompiler: true,
  ...(isExport
    ? { output: "export", basePath: process.env.BASE_PATH ?? "" }
    : { cacheComponents: true, partialPrefetching: true }),
  turbopack: {
    // This folder, even when a folder above it has a lockfile of its own.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
