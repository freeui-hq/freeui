import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  return {
    // Preview frames under /view are marked noindex in their own metadata.
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
