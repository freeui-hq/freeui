import Link from "next/link"

import { HeroStatement } from "@/registry/freeui/blocks/hero-statement"
import { Frame } from "@/registry/freeui/templates/studio/frame"

/** The not-found page: the same wall and the same light, with nothing on it. */
export default function NotFound() {
  return (
    <Frame>
      <HeroStatement
        statement="There is no page on this wall."
        facts={[{ label: "Error", value: "404" }]}
        action={{ label: "See the work", href: "/#work" }}
        link={Link}
      />
    </Frame>
  )
}
