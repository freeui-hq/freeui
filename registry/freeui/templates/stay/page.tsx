import { Hanken_Grotesk } from "next/font/google"
import { CtaPhoto } from "@/registry/freeui/blocks/cta-photo"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroPhoto } from "@/registry/freeui/blocks/hero-photo"
import { ImageSplit } from "@/registry/freeui/blocks/image-split"
import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"
import { PhotoBand } from "@/registry/freeui/blocks/photo-band"
import { PhotoCards } from "@/registry/freeui/blocks/photo-cards"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Hanken_Grotesk({ subsets: ["latin"], preload: false })

export const metadata = {
  title: "Hollow Pines, six cabins on Lake Vesi",
  description: "Timber cabins among the pines, a sauna on the shore and breakfast at your door. Open all year.",
}

const SCENES = "/images/scenes/pine-cabins"
const BOOK = { label: "Check dates", href: "#book" }

export default function StayPage() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarPlain
        brand={{ label: "Hollow Pines", href: "/" }}
        links={[
          { label: "Cabins", href: "#cabins" },
          { label: "The lake", href: "#lake" },
          { label: "Questions", href: "#questions" },
        ]}
        signIn={null}
        cta={BOOK}
        sticky
      />
      <main>
        <HeroPhoto
          words="above"
          align="center"
          photo={{
            src: `${SCENES}/cabin-by-the-lake.webp`,
            night: `${SCENES}/cabin-by-the-lake-night.webp`,
            portrait: `${SCENES}/cabin-in-the-pines.webp`,
            position: "62% 50%",
          }}
          primaryAction={BOOK}
          secondaryAction={{ label: "See the cabins", href: "#cabins" }}
        />
        <PhotoCards
          id="cabins"
          className="scroll-mt-16"
          title="Three ways to stay"
          description="Every cabin has a kitchen, a wood stove and a window onto the trees. Linen, towels and firewood are ready when you arrive."
          action={null}
          cards={[
            {
              title: "Lake cabin",
              meta: "Sleeps 2 · 28 m² · Window onto the water",
              price: "From €240 a night",
              photo: { src: `${SCENES}/bedroom.webp` },
              href: BOOK.href,
            },
            {
              title: "Forest cabin",
              meta: "Sleeps 4 · 41 m² · Wood stove and a loft",
              price: "From €310 a night",
              photo: { src: `${SCENES}/fireplace.webp` },
              href: BOOK.href,
            },
            {
              title: "The sauna",
              meta: "On the shore · An hour for each cabin, every evening",
              price: "Included",
              photo: { src: `${SCENES}/sauna.webp` },
            },
          ]}
        />
        <ImageSplit
          id="lake"
          layout="columns"
          className="scroll-mt-16"
          rows={[
            {
              eyebrow: "Mornings",
              title: "Breakfast at your door at eight",
              text: "Rye bread from the village, butter, berries from the forest and a pot of coffee, left on a tray outside. Or come to the long table in the main house.",
              photo: { src: `${SCENES}/breakfast.webp` },
            },
            {
              eyebrow: "The lake",
              title: "A jetty, two boats and no engines",
              text: "Swim from the jetty from May to September, row out to the island, or walk the shore path, which takes about two hours round.",
              photo: { src: `${SCENES}/jetty.webp` },
            },
          ]}
        />
        <PhotoBand
          photo={{ src: `${SCENES}/forest.webp`, night: `${SCENES}/forest-night.webp` }}
          caption="The forest behind the cabins"
        />
        <div id="questions" className="scroll-mt-16">
          <FaqAccordion
            title="Before you come"
            description="Anything else, write to us and a person will answer the same day."
            items={[
              {
                question: "How do we get there?",
                answer: "By car it is three hours from Helsinki, with parking by the main house. By train to Savonlinna, where we can meet you for €40 each way.",
              },
              {
                question: "Is it open in winter?",
                answer: "All year. In winter the lake freezes and we lend skis and skates. The cabins are heated and the sauna is at its best.",
              },
              {
                question: "Can we bring a dog?",
                answer: "In the forest cabins, yes, for €20 a stay. The lake cabins stay free of pets for guests with allergies.",
              },
              {
                question: "What if we need to cancel?",
                answer: "Cancel up to 14 days before you arrive and we refund everything. After that we refund half, or move your stay to another date.",
              },
            ]}
            contact={{ prompt: "Something else?", label: "Write to us", href: "mailto:stay@hollowpines.example" }}
          />
        </div>
        <CtaPhoto
          id="book"
          className="scroll-mt-16"
          photo={{ src: `${SCENES}/jetty.webp`, position: "40% 50%" }}
          title="Come for two nights, stay for four"
          description="Two nights is the shortest stay. From the fourth night, the price of each night drops by a fifth."
          primaryAction={{ label: "Check dates", href: "#" }}
          secondaryAction={{ label: "Call +358 15 000 000", href: "tel:+35815000000" }}
        />
      </main>
      <FooterColumns
        brand="Hollow Pines"
        tagline="Six cabins on Lake Vesi, Finland. Open all year."
        columns={[
          {
            title: "Stay",
            links: [
              { label: "Cabins", href: "#cabins" },
              { label: "Check dates", href: "#book" },
              { label: "Gift a stay", href: "#" },
            ],
          },
          {
            title: "Contact",
            links: [
              { label: "stay@hollowpines.example", href: "mailto:stay@hollowpines.example" },
              { label: "Getting here", href: "#questions" },
            ],
          },
        ]}
        legal="© Hollow Pines"
      />
    </div>
  )
}
