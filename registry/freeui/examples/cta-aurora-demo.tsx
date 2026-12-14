import { CtaAurora } from "@/registry/freeui/blocks/cta-aurora"

export default function CtaAuroraDemo() {
  return (
    <>
      <CtaAurora
        // The site's one Shine Button. Without shine, the buttons are plain.
        shine
      />
      <CtaAurora
        title="Take it with you"
        description="The app is free with every plan. Sign in, and your launches are already there."
        // Two ways to the same thing, so the buttons are equals.
        actions={[
          { hint: "For iPhone and iPad", label: "App Store", href: "#" },
          { hint: "For Android", label: "Google Play", href: "#" },
        ]}
        // A plain panel, for a page whose one decorative background is elsewhere.
        aurora={false}
      />
    </>
  )
}
