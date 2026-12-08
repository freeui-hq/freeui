import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The site is fully static: `next build` writes it to out/, which Cloudflare serves as
  // static assets (see wrangler.jsonc). Anything that needs a server at request time,
  // such as cookies, headers(), Server Actions, ISR or a proxy, is not available.
  // Response headers for the registry JSON and llms.txt live in public/_headers.
  output: "export",
}

export default nextConfig
