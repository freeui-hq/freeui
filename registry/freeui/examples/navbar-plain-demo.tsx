import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"

/** A scrolling frame, so the sticky bar can be seen staying put. */
export default function NavbarPlainDemo() {
  return (
    <div className="h-[560px] overflow-y-auto bg-background">
      <NavbarPlain sticky />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 pt-20 pb-24">
        <p className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Scroll this frame.</p>
        <p className="max-w-md text-lg text-muted-foreground">
          The bar keeps to the top and stays a bar. On a narrow screen, Menu lists the links under it.
        </p>
        <div aria-hidden className="mt-8 grid w-full gap-4">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-40 border-t" />
          ))}
        </div>
      </div>
    </div>
  )
}
