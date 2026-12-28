import { Newsreader } from "next/font/google"
import { CtaPhoto } from "@/registry/freeui/blocks/cta-photo"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroPhoto } from "@/registry/freeui/blocks/hero-photo"
import { ImageSplit } from "@/registry/freeui/blocks/image-split"
import { MenuList } from "@/registry/freeui/blocks/menu-list"
import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"
import { PhotoBand } from "@/registry/freeui/blocks/photo-band"
import { VisitDetails } from "@/registry/freeui/blocks/visit-details"

/** The headings wear it; everything else keeps your app's own typeface. */
const serif = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", preload: false })

export const metadata = {
  title: "Ostra, a seafood restaurant on the harbour in Cascais",
  description: "Forty seats, a menu written after the boats come in, and a window onto the sea. Wednesday to Sunday.",
}

const SCENES = "/images/scenes/coastal-kitchen"
const BOOK = { label: "Book a table", href: "#visit" }

export default function RestaurantPage() {
  return (
    <div className={`${serif.variable} contents [&_:is(h1,h2,h3)]:[font-family:var(--font-newsreader)]`}>
      <NavbarPlain
        brand={{ label: "Ostra", href: "/" }}
        links={[
          { label: "Menu", href: "#menu" },
          { label: "The kitchen", href: "#kitchen" },
          { label: "Find us", href: "#visit" },
        ]}
        signIn={null}
        cta={BOOK}
        sticky
      />
      <main>
        <HeroPhoto
          words="above"
          photo={{
            src: `${SCENES}/dining-room.webp`,
            night: `${SCENES}/dining-room-night.webp`,
            portrait: `${SCENES}/window-table.webp`,
            position: "65% 50%",
          }}
          eyebrow="Ostra · On the harbour in Cascais"
          title="Fish from the morning boats, cooked over fire"
          description="Forty seats by the window, a menu written at noon and a kitchen you can see from every table. Wednesday to Sunday."
          primaryAction={BOOK}
          secondaryAction={{ label: "Today's menu", href: "#menu" }}
          caption="The dining room, late morning"
        />
        <ImageSplit
          id="kitchen"
          layout="columns"
          className="scroll-mt-16"
          rows={[
            {
              eyebrow: "The kitchen",
              title: "Whatever the boats brought in",
              text: "The menu is written at noon, after the harbour. Four cooks, one open kitchen and a grill you can see from every seat.",
              photo: { src: `${SCENES}/kitchen.webp` },
            },
            {
              eyebrow: "The bread",
              title: "Baked in the morning, gone by nine",
              text: "Our sourdough proves overnight and goes in the oven at six. It comes to every table with oil from a grove we visit each autumn.",
              photo: { src: `${SCENES}/bread-and-oil.webp` },
            },
          ]}
        />
        <MenuList id="menu" className="scroll-mt-16" photo={{ src: `${SCENES}/oysters.webp`, alt: "Oysters on crushed ice with lemon on a grey stoneware plate." }} />
        <PhotoBand
          photo={{ src: `${SCENES}/harbour.webp`, night: `${SCENES}/harbour-night.webp` }}
          caption="The harbour, a minute's walk from the door"
        />
        <VisitDetails id="visit" className="scroll-mt-16" photo={{ src: `${SCENES}/glasses.webp`, alt: "Two glasses of white wine on a table in evening light." }} />
        <CtaPhoto
          photo={{ src: `${SCENES}/plating.webp`, position: "50% 40%" }}
          title="Private dining for up to twelve"
          description="The long table by the kitchen, with a menu we plan together. Tell us the date and how many of you there are."
          primaryAction={{ label: "Ask about a date", href: "mailto:table@ostra.example" }}
          secondaryAction={null}
        />
      </main>
      <FooterColumns
        brand="Ostra"
        tagline="Rua do Cais 12, Cascais. Wednesday to Sunday."
        columns={[
          {
            title: "Visit",
            links: [
              { label: "Book a table", href: "#visit" },
              { label: "Menu", href: "#menu" },
              { label: "Private dining", href: "mailto:table@ostra.example" },
            ],
          },
          {
            title: "Follow",
            links: [
              { label: "Instagram", href: "#" },
              { label: "Newsletter", href: "#" },
            ],
          },
        ]}
        legal="© Ostra"
      />
    </div>
  )
}
