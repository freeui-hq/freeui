/** One project: its place in the grid on the home page, and the top of its case study. */
export type Project = {
  id: string
  client: string
  title: string
  meta: string
  image: string
  /** What the picture shows. */
  alt: string
  /** The part of it to keep when it is cropped. */
  position?: string
  href: string
}

// In the order they hang on the home page, which is also the order "next project" follows.
export const PROJECTS: Project[] = [
  {
    id: "tidewater",
    client: "Tidewater",
    title: "Sailing lessons, booked by the tide",
    meta: "Identity and website, 2026",
    image: "/images/covers/sailcloth.webp",
    alt: "A white sail full of wind above a deep blue sea",
    href: "/work/tidewater",
  },
  {
    id: "lumio",
    client: "Lumio",
    title: "A lamp that needs no manual",
    meta: "Packaging and print, 2026",
    image: "/images/covers/frosted-sphere.webp",
    alt: "A round lamp of frosted glass, lit from inside, on a stone table",
    href: "/work/lumio",
  },
  {
    id: "northpeak",
    client: "Northpeak",
    title: "An app you can use in gloves",
    meta: "Product, 2025",
    image: "/images/covers/snowy-ridge.webp",
    alt: "A surveyor's tripod on a bright, snowy ridge",
    position: "50% 10%",
    href: "/work/northpeak",
  },
]

/** What a case study needs to know of its project: its name, its cover and the project after it. */
export function caseOf(id: string) {
  const index = PROJECTS.findIndex((project) => project.id === id)
  const { client, title, image, alt, position } = PROJECTS[index]!
  return {
    id,
    client,
    title,
    cover: { src: image, alt, position },
    next: PROJECTS.length > 1 ? PROJECTS[(index + 1) % PROJECTS.length] : null,
  }
}
