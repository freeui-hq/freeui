import { Figtree } from "next/font/google"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Figtree({ subsets: ["latin"], preload: false })

const NAVIGATION = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "Reviews", href: "/#reviews" },
  { label: "FAQ", href: "/#faq" },
]

/** The not-found page for the mobile app template: same navigation and footer, scrambled 404. */
export default function NotFound() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarFloating
        brand={{ label: "Kite", href: "/" }}
        links={NAVIGATION}
        signIn={{ label: "Web app", href: "#" }}
        cta={{ label: "Get the app", href: "/#download" }}
      />
      <main>
        <NotFoundScramble
          description="The link may be old, or the page moved. The app, the reviews and the answers are all on the home page."
          primaryAction={{ label: "Back to home", href: "/" }}
          secondaryAction={{ label: "Get the app", href: "/#download" }}
          links={NAVIGATION}
        />
      </main>
      <FooterColumns tagline="Launch checklists, timelines and owners on iOS and Android." />
    </div>
  )
}
