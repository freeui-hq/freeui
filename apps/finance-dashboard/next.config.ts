import type { NextConfig } from "next"

/**
 * `STATIC_EXPORT=1 pnpm build` writes the app to out/ as plain files for any static host. Everything
 * works that way too, because the data lives in the browser. `BASE_PATH=/money` serves it from there.
 */
const isExport = process.env.STATIC_EXPORT === "1"
const basePath = process.env.BASE_PATH ?? ""

const nextConfig: NextConfig = {
  reactCompiler: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(isExport ? { output: "export" } : { cacheComponents: true, partialPrefetching: true }),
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
