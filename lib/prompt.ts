import { registryItemUrl, siteConfig } from "@/config/site"
import { kinds, type RegistryEntry } from "@/registry/catalog"
import { PHOTO_ROOT, photoSets } from "@/registry/photos"
import { sampleProduct } from "@/registry/samples"

/** The set photos a source shows, in the order they first appear, with their set. */
export function scenePhotosIn(code: string) {
  const found = new Map<string, { set: (typeof photoSets)[number]; photo: (typeof photoSets)[number]["photos"][number] }>()
  // Sources write either the whole path or a set's folder as SCENES and the file after it.
  const folders = [...code.matchAll(/["'`]\/images\/scenes\/([a-z-]+)["'`]/g)].map((match) => match[1])
  const refs = [
    ...[...code.matchAll(/\/images\/scenes\/([a-z-]+)\/([a-z-]+?)(?:-night)?\.webp/g)].map((m) => [m[1], m[2]] as const),
    ...folders.flatMap((set) =>
      [...code.matchAll(/\$\{SCENES\}\/([a-z-]+?)(?:-night)?\.webp/g)].map((m) => [set, m[1]] as const)
    ),
  ]
  for (const [setId, id] of refs) {
    const set = photoSets.find((s) => s.id === setId)
    const photo = set?.photos.find((p) => p.id === id)
    if (set && photo) found.set(`${setId}/${id}`, { set, photo })
  }
  return [...found.values()]
}

/** What the prompt says about an item's photos: what each is for, and how to make your own. */
function photoBrief(code: string) {
  const photos = scenePhotosIn(code)
  if (!photos.length) return []
  const sets = [...new Set(photos.map(({ set }) => set))]
  return [
    "",
    `Photos: it shows ${photos.length} from the FreeUI photo sets (${sets.map((set) => set.title).join(", ")}), AI-generated and free under CC0. Use the site's own photos where they exist. Keep a set photo only if it fits the site, copied into public${PHOTO_ROOT} rather than loaded from ${new URL(siteConfig.url).host}. What each one is for:`,
    ...photos.map(
      ({ set, photo }) =>
        `- ${set.id}/${photo.id}, ${photo.aspect}${photo.night ? ", with a night version for dark mode" : ""}: ${photo.use}`
    ),
    "",
    "To make photos of the site's own subject that do the same jobs, give an image model one shot per photo, at the same shape, followed by one art direction for the whole site. These were made from:",
    ...sets.map((set) => `Art direction (${set.title}): ${set.style}`),
    ...photos.map(({ photo }) => `- ${photo.id} (${photo.aspect}): ${photo.prompt}`),
    "Make a night version from its day photo, asking for the same shot in the evening, never by darkening the day photo. Keep a calm third of each wide photo for the words that sit on it.",
  ]
}

/** The text behind every "Copy prompt" button: everything an agent needs, nothing it doesn't. */
export function promptFor(entry: RegistryEntry, code = "") {
  const kindPath = kinds[entry.kind].path
  return [
    `Add the FreeUI ${entry.kind} "${entry.title}" to this project.`,
    "",
    `What it is: ${entry.description}`,
    `When to use it: ${entry.whenToUse}`,
    "",
    `Install: npx shadcn@latest add ${registryItemUrl(entry.name)}`,
    `Docs, props and example: ${siteConfig.url}/${kindPath}/${entry.name}`,
    `Full catalogue for choosing other pieces: ${siteConfig.url}/llms.txt`,
    "",
    "Keep the project's existing shadcn/ui theme tokens (bg-background, text-foreground, bg-primary, border-border). Do not hardcode colours, and keep the component's reduced-motion handling.",
    ...(entry.kind === "block" || entry.kind === "template"
      ? [
          scenePhotosIn(code).length
            ? "Its copy, names and figures are made-up samples. Replace them with this business's own, and leave out figures and quotes it does not really have."
            : "Its copy, names, figures and photos are made-up samples. Replace them with this product's own, and leave out logos, figures and quotes it does not really have.",
        ]
      : []),
    ...photoBrief(code),
  ].join("\n")
}

export const sitePrompt = [
  `Build this site with FreeUI (${siteConfig.url}), a free library of animated React components and page blocks.`,
  "",
  `1. Read ${siteConfig.url}/llms.txt to see every component and block, with notes on when to use each, and its rules for pages that do not look generated.`,
  `2. Decide the look first: the brand's colour as --primary and a typeface that suits the product; ${siteConfig.url}/themes writes the CSS and the next/font code for both.`,
  "3. Install what you need with the shadcn CLI, e.g. npx shadcn@latest add " + registryItemUrl("marquee"),
  "4. Compose pages from blocks first, then adjust copy and layout. Keep the shadcn/ui theme tokens so colours stay consistent.",
  "5. Show logos, figures and quotes only when they are real; otherwise leave those sections out. A business that sells with pictures, such as a restaurant, a stay or a shop, needs photos: use its own, or the CC0 photo sets at " + siteConfig.url + "/scenes, never a gradient in their place.",
  "6. Use motion sparingly: one memorable moment per page beats an animation on every section.",
  `7. Before you finish, replace every sample: ${sampleProduct} and the other made-up companies, places, people and figures. Copy any set photos you keep into the project; nothing may load from ${siteConfig.url}/images.`,
].join("\n")
