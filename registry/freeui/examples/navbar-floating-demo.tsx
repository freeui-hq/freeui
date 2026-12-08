import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"

/** A scrolling frame so the bar can be seen tucking into its floating pill. */
export default function NavbarFloatingDemo() {
  return (
    <div className="h-[560px] overflow-y-auto bg-background">
      <NavbarFloating />
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pt-24 pb-24 text-center">
        <p className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Scroll this frame.</p>
        <p className="max-w-md text-lg text-muted-foreground">
          Past the first few pixels the bar narrows, picks up a surface and floats above the content.
        </p>
        <div aria-hidden className="mt-8 grid w-full gap-4">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-40 rounded-2xl border bg-muted/50" />
          ))}
        </div>
      </div>
    </div>
  )
}
