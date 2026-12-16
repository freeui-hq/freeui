import { Photo } from "@/registry/freeui/ui/photo"

export default function PhotoDemo() {
  return (
    <figure className="w-full max-w-xl">
      {/* Switch the theme to see the night version, and narrow the window for the tall crop. */}
      <Photo
        photo={{
          src: "/images/scenes/upland/ridge.webp",
          night: "/images/scenes/upland/ridge-night.webp",
          portrait: "/images/scenes/upland/path-in-mist.webp",
          alt: "A walker far off on a grassy ridge under a wide grey sky.",
          position: "65% 50%",
        }}
        className="aspect-[16/9] w-full rounded-md max-sm:aspect-[3/4]"
      />
      <figcaption className="mt-3 text-sm text-muted-foreground">Day, night and a tall crop for phones, from one prop.</figcaption>
    </figure>
  )
}
