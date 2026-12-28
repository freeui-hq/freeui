import { Archivo } from "next/font/google"
import { CtaPlain } from "@/registry/freeui/blocks/cta-plain"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroPhoto } from "@/registry/freeui/blocks/hero-photo"
import { ImageSplit } from "@/registry/freeui/blocks/image-split"
import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"
import { PhotoBand } from "@/registry/freeui/blocks/photo-band"
import { PhotoCards } from "@/registry/freeui/blocks/photo-cards"
import { ProcessTiles } from "@/registry/freeui/blocks/process-tiles"

/** The site's typeface, a little wider in the headings. */
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], preload: false })

export const metadata = {
  title: "Fellwalk, walking gear made in Kendal",
  description: "A small range of walking gear, cut and sewn in Kendal, tested on the fells and mended for life.",
}

const SCENES = "/images/scenes/upland"

export default function OutdoorShopPage() {
  return (
    <div className={`${sans.className} contents [&_:is(h1,h2)]:[font-stretch:112%]`}>
      <NavbarPlain
        brand={{ label: "Fellwalk", href: "/" }}
        links={[
          { label: "Shop", href: "#shop" },
          { label: "How it's made", href: "#made" },
          { label: "Repairs", href: "#repairs" },
        ]}
        signIn={null}
        cta={{ label: "Shop the range", href: "#shop" }}
        sticky
      />
      <main>
        <HeroPhoto
          align="center"
          photo={{
            src: `${SCENES}/ridge.webp`,
            night: `${SCENES}/ridge-night.webp`,
            portrait: `${SCENES}/path-in-mist.webp`,
            position: "70% 50%",
          }}
          eyebrow="Fellwalk · Made in Kendal"
          title="Gear for a long day on the hill"
          description="Six things we make well: a jacket, a pack, boots and what you need beside them. Cut and sewn in Kendal, mended for as long as you wear them."
          primaryAction={{ label: "Shop the range", href: "#shop" }}
          secondaryAction={{ label: "How it's made", href: "#made" }}
          caption="Fairfield, November"
        />
        <PhotoCards
          id="shop"
          className="scroll-mt-16"
          title="The range"
          description="Each piece comes in a few colours and every size, with free returns for sixty days."
          action={{ label: "See all six", href: "#" }}
          cards={[
            {
              title: "Fell jacket",
              meta: "Waxed cotton · Wool lining · Five colours",
              price: "£295",
              photo: { src: `${SCENES}/jacket.webp` },
              href: "#",
            },
            {
              title: "Day pack, 24 litres",
              meta: "Canvas and leather · Fits a laptop",
              price: "£180",
              photo: { src: `${SCENES}/pack.webp` },
              href: "#",
            },
            {
              title: "Ridge boots",
              meta: "Leather · Resoled for £60",
              price: "£240",
              badge: "Back in April",
              photo: { src: `${SCENES}/boots.webp` },
              href: "#",
            },
          ]}
        />
        <ProcessTiles id="made" className="scroll-mt-16" />
        <PhotoBand
          photo={{ src: `${SCENES}/moor.webp`, night: `${SCENES}/moor-night.webp` }}
          caption="Where we test it"
        />
        <ImageSplit
          id="repairs"
          layout="columns"
          className="scroll-mt-16"
          rows={[
            {
              eyebrow: "Repairs",
              title: "Send it back and we fix it, for life",
              text: "A torn sleeve, a broken buckle, a seam that has let go: post it to the workshop and we send it back mended, free, usually within two weeks.",
              photo: { src: `${SCENES}/workshop.webp` },
              action: { label: "Start a repair", href: "#" },
            },
            {
              eyebrow: "The flask",
              title: "The things you take with you",
              text: "Our enamel flask and mug, a wool hat and gloves, chosen because we carry them ourselves.",
              photo: { src: `${SCENES}/flask.webp` },
            },
          ]}
        />
        <CtaPlain
          title="A walk a month, by email"
          description="One route we walked, with the map, the weather and where to stop for tea. No sales, and you can leave any time."
          primaryAction={{ label: "Get the walks", href: "#" }}
          secondaryAction={null}
        />
      </main>
      <FooterColumns
        brand="Fellwalk"
        tagline="Walking gear made in Kendal, Cumbria."
        columns={[
          {
            title: "Shop",
            links: [
              { label: "Jackets", href: "#" },
              { label: "Packs", href: "#" },
              { label: "Boots", href: "#" },
            ],
          },
          {
            title: "Help",
            links: [
              { label: "Repairs", href: "#repairs" },
              { label: "Sizes", href: "#" },
              { label: "Returns", href: "#" },
            ],
          },
        ]}
        legal="© Fellwalk"
      />
    </div>
  )
}
