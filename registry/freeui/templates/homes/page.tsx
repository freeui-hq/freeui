import { Instrument_Sans } from "next/font/google"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroEditorial } from "@/registry/freeui/blocks/hero-editorial"
import { ImageSplit } from "@/registry/freeui/blocks/image-split"
import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"
import { PhotoBand } from "@/registry/freeui/blocks/photo-band"
import { PhotoCards } from "@/registry/freeui/blocks/photo-cards"
import { ProcessTiles } from "@/registry/freeui/blocks/process-tiles"
import { VisitDetails } from "@/registry/freeui/blocks/visit-details"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Instrument_Sans({ subsets: ["latin"], preload: false })

export const metadata = {
  title: "Alder Row, five brick houses in Walthamstow",
  description: "Five three-bedroom houses with oak floors, tall windows and a walled garden each. Two are still for sale.",
}

const SCENES = "/images/scenes/townhouses"
const VIEWING = { label: "Book a viewing", href: "#viewing" }

export default function HomesPage() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarPlain
        brand={{ label: "Alder Row", href: "/" }}
        links={[
          { label: "The houses", href: "#houses" },
          { label: "How they are built", href: "#built" },
          { label: "Questions", href: "#questions" },
        ]}
        signIn={null}
        cta={VIEWING}
        sticky
      />
      <main>
        <HeroEditorial action={VIEWING} />
        <PhotoCards
          id="houses"
          className="scroll-mt-16"
          title="The houses"
          description="Every house has three bedrooms over three floors, a kitchen that opens onto the garden and a study under the roof."
          action={{ label: "Download the plans", href: "#" }}
          cards={[
            {
              title: "No. 2",
              meta: "3 bedrooms · 118 m² · Garden facing south",
              price: "£895,000",
              badge: "For sale",
              photo: { src: `${SCENES}/kitchen.webp` },
              href: VIEWING.href,
            },
            {
              title: "No. 4",
              meta: "3 bedrooms · 121 m² · Corner garden",
              price: "£925,000",
              badge: "For sale",
              photo: { src: `${SCENES}/living-room.webp` },
              href: VIEWING.href,
            },
            {
              title: "Nos. 1, 3 and 5",
              meta: "Sold to their first owners in 2026",
              photo: { src: `${SCENES}/bedroom.webp` },
            },
          ]}
        />
        <ProcessTiles
          id="built"
          className="scroll-mt-16"
          title="Built to last a century"
          description="We build a few houses at a time, with the same architect and the same builders, and we keep the drawings for whoever lives there next."
          tiles={[
            {
              title: "Brick",
              points: ["Handmade in Bedfordshire", "Laid in lime mortar", "Weathers rather than wears"],
              photo: { src: `${SCENES}/materials.webp` },
            },
            {
              title: "Oak",
              text: "Floors, stairs and windowsills in English oak, oiled rather than lacquered, so a scratch can be sanded out.",
              photo: { src: `${SCENES}/stair.webp` },
            },
            {
              title: "Warmth",
              points: ["Heat pump and underfloor heating", "Triple glazing", "Bills of about £70 a month"],
              photo: { src: `${SCENES}/bedroom.webp`, position: "50% 60%" },
            },
          ]}
        />
        <PhotoBand
          photo={{ src: `${SCENES}/brickwork.webp`, night: `${SCENES}/brickwork-night.webp` }}
          width="contained"
          caption="Brick laid in lime, on the street front"
        />
        <ImageSplit
          rows={[
            {
              eyebrow: "Outside",
              title: "A walled garden behind every house",
              text: "Each garden is about eleven metres long, walled in the same brick as the houses, with a stone terrace by the kitchen and a tree already planted.",
              photo: { src: `${SCENES}/garden.webp` },
            },
          ]}
        />
        <VisitDetails
          id="viewing"
          className="scroll-mt-16"
          title="Come and see No. 3"
          address={["Alder Row", "3 Alder Row", "London E17"]}
          hours={[
            { days: "Saturday", time: "10 am to 4 pm" },
            { days: "Weekdays", time: "By appointment" },
          ]}
          hoursNote="No. 3 is furnished, so you can see how the rooms work. Viewings last about forty minutes."
          contact={[
            { label: "Phone", value: "020 0000 0000", href: "tel:+442000000000" },
            { label: "Email", value: "homes@alderrow.example", href: "mailto:homes@alderrow.example" },
          ]}
          action={{ label: "Book a viewing", href: "#" }}
          photo={{ src: `${SCENES}/front-door.webp`, alt: "A front door of oak in a pale brick wall, with a step and a planter." }}
        />
        <div id="questions" className="scroll-mt-16">
          <FaqAccordion
            title="Questions buyers ask"
            description="Anything else, ask us at a viewing or by email."
            items={[
              {
                question: "Is there a warranty?",
                answer: "Every house comes with a ten-year structural warranty, and we fix anything that goes wrong in the first two years ourselves.",
              },
              {
                question: "What are the running costs?",
                answer: "The houses are rated EPC A. Heating and hot water come to about £70 a month for a family of four, measured over the first winter in No. 1.",
              },
              {
                question: "Is there parking?",
                answer: "Each house has a residents' permit for the street and a covered space for two bikes. Walthamstow Central is an eight-minute walk.",
              },
            ]}
            contact={{ prompt: "Ready to talk?", label: "Email the sales team", href: "mailto:homes@alderrow.example" }}
          />
        </div>
      </main>
      <FooterColumns
        brand="Alder Row"
        tagline="Five houses in Walthamstow, London E17."
        columns={[
          {
            title: "The houses",
            links: [
              { label: "For sale", href: "#houses" },
              { label: "Plans", href: "#" },
              { label: "Book a viewing", href: "#viewing" },
            ],
          },
          {
            title: "Contact",
            links: [
              { label: "homes@alderrow.example", href: "mailto:homes@alderrow.example" },
              { label: "020 0000 0000", href: "tel:+442000000000" },
            ],
          },
        ]}
        legal="© Alder Row. Pictures show No. 3 and are a guide only."
      />
    </div>
  )
}
