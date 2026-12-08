import type { NextConfig } from "next"

const openHeaders = [
  { key: "Access-Control-Allow-Origin", value: "*" },
  { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600" },
]

const nextConfig: NextConfig = {
  // Registry JSON and llms.txt are read by the shadcn CLI, MCP servers and AI agents.
  async headers() {
    return [
      { source: "/r/:path*", headers: openHeaders },
      { source: "/llms.txt", headers: openHeaders },
      { source: "/llms-full.txt", headers: openHeaders },
    ]
  },
}

export default nextConfig
