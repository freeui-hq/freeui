import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { kinds, registry } from "@/registry/catalog"
import { photoSets } from "@/registry/photos"

export const dynamic = "force-static"

/** Every public page: the overviews, the docs and one page per component, motion piece, block, template and photo set. */
export default function sitemap(): MetadataRoute.Sitemap {
  const overviews = ["", "/templates", "/components", "/motion", "/icons", "/blocks", "/themes", "/scenes", "/scenes/hero-builder", "/docs", "/docs/motion", "/docs/openui"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    priority: path === "" ? 1 : 0.8,
  }))
  const items = registry.map((entry) => ({
    url: `${siteConfig.url}/${kinds[entry.kind].path}/${entry.name}`,
    priority: entry.kind === "template" ? 0.7 : 0.6,
  }))
  const sets = photoSets.map((set) => ({ url: `${siteConfig.url}/scenes/${set.id}`, priority: 0.6 }))
  return [...overviews, ...items, ...sets]
}
