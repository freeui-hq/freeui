import { Orbit, OrbitRing } from "@/registry/freeui/ui/orbit"

// The tools a Kite plan pulls from, as plain glyphs so they follow the theme.
const inner = [
  { name: "Calendar", path: "M5 7h14v12H5zM5 10h14M9 4v4M15 4v4" },
  { name: "Docs", path: "M7 4h7l4 4v12H7zM14 4v4h4M10 13h5M10 16h5" },
  { name: "Chat", path: "M5 6h14v9H10l-4 3v-3H5z" },
]

const outer = [
  { initials: "HK", photo: "/images/people/hana-kim.webp" },
  { initials: "JT", photo: "/images/people/jonas-tamm.webp" },
  { initials: "AM", photo: "/images/people/amara-mensah.webp" },
  { initials: "KL", photo: "/images/people/kofi-larbi.webp" },
  { initials: "FH", photo: "/images/people/freya-holm.webp" },
]

export default function OrbitDemo() {
  return (
    <Orbit className="max-w-72">
      <div className="bg-primary text-primary-foreground grid size-14 place-items-center rounded-2xl text-lg font-semibold shadow-sm">
        Kite
      </div>
      <OrbitRing radius={0.5} duration={28}>
        {inner.map((tool) => (
          <span
            key={tool.name}
            className="bg-background text-foreground grid size-10 place-items-center rounded-full border shadow-xs"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" role="img" aria-label={tool.name}>
              <path d={tool.path} />
            </svg>
          </span>
        ))}
      </OrbitRing>
      <OrbitRing radius={0.88} duration={48} reverse startAngle={20}>
        {outer.map((person) => (
          // The photo sits above the initials, so a missing photo leaves the initials.
          <span
            key={person.initials}
            className="bg-muted text-muted-foreground ring-background relative grid size-10 place-items-center overflow-hidden rounded-full text-xs font-semibold ring-2"
          >
            {person.initials}
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${person.photo}")` }}
            />
          </span>
        ))}
      </OrbitRing>
    </Orbit>
  )
}
