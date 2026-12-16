// The prompts the Scenes pages hand to an agent. They name no UI library: the agent builds in the
// project's own stack, and FreeUI comes in only as one option.

import { siteConfig } from "@/config/site"
import { photoPath, type PhotoSet } from "@/registry/photos"

/** A prompt to build a site's pages around one set, in whatever stack the project uses. */
export function setPrompt(set: PhotoSet) {
  const url = (id: string, night = false) => `${siteConfig.url}${photoPath(set.id, id, night)}`
  return `Use the "${set.title}" photo set from FreeUI Scenes for this site's photos. It suits: ${set.suits.join(", ")}. The photos are AI-generated and free under CC0: no credit needed.

Build in the project's own stack, components and styling. Nothing here needs a particular framework or UI library.

1. Download the photos you use into the project's public folder (keep the folder name ${set.id}) and serve them from there; do not load them from ${new URL(siteConfig.url).host}.
2. Put each photo where it is meant to go:
${set.photos
  .map(
    (photo) =>
      `   - ${photo.id} (${photo.aspect}): ${photo.use} ${url(photo.id)}${photo.night ? `\n     Night version for dark mode: ${url(photo.id, true)}` : ""}\n     Alt: "${photo.alt}"`
  )
  .join("\n")}
3. Show a photo with a night version through a <picture> element with a (prefers-color-scheme: dark) source, or the framework's equivalent, so only one downloads. On phones, show the tall photo in place of the wide one in the first screen.
4. Words on a photo go on its calm third, over a dark wash strong enough to read. Crop with object-fit: cover; never stretch.
5. Use photos from this one set across the site, so it looks shot by one photographer. Do not fill the gaps with gradients, glows or unrelated stock photos.
6. Pick type and colour that suit the set's mood (${set.mood.toLowerCase()}), not the framework's defaults.
7. When the business has its own photos, use those instead, and make new ones in the same style from the prompts below.

To make more photos of this business's own subject in the same style, give an image model one shot at a time, at the shape listed, followed by this art direction (with the subject first, the model draws the subject rather than the setting):

Art direction: ${set.style}

${set.photos.map((photo) => `- ${photo.id} (${photo.aspect}): ${photo.prompt}`).join("\n")}

Make a night version from its day photo by asking for the same shot in the evening, never by darkening the day photo.

To compose the first screen visually, open ${siteConfig.url}/scenes/hero-builder?set=${set.id}, then copy it as HTML, React, Vue, Svelte or a prompt.
If the project uses FreeUI (shadcn/ui), its blocks with photos take these photos directly: see ${siteConfig.url}/llms.txt.`
}
