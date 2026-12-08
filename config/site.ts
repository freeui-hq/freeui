/**
 * Single place for names and URLs. Change the domain here once it is decided;
 * install commands, registry dependency URLs and llms.txt all read from it.
 */
export const siteConfig = {
  name: "FreeUI",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://freeui.dev").replace(/\/$/, ""),
  title: "FreeUI · Free animated components and page blocks for React",
  description:
    "Free, MIT-licensed animated components and full page blocks for React, Tailwind CSS and Motion. Install with the shadcn CLI, or hand them to your AI agent.",
  github: "https://github.com/freeui-dev/freeui",
  /** Namespace to use once the registry is listed in the shadcn registry index. */
  namespace: "@freeui",
  license: "MIT",
} as const

export function registryItemUrl(name: string) {
  return `${siteConfig.url}/r/${name}.json`
}
