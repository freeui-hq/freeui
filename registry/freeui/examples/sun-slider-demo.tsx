import { SunSlider } from "@/registry/freeui/ui/sun-slider"

export default function SunSliderDemo() {
  return (
    <SunSlider
      aria-label="Time of day at the resort"
      day={
        <div
          role="img"
          aria-label="A pool by the sea, by day and by night"
          className="size-full bg-cover bg-center"
          style={{ backgroundImage: "url(/images/scenes/tropical-resort/pool.webp)" }}
        />
      }
      night={
        <div
          className="size-full bg-cover bg-center"
          style={{ backgroundImage: "url(/images/scenes/tropical-resort/pool-night.webp)" }}
        />
      }
      horizon={46}
      className="aspect-[4/3] w-full max-w-3xl sm:aspect-video"
    />
  )
}
