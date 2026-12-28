import { ContourBackground } from "@/registry/freeui/ui/contour-background"

export default function ContourBackgroundDemo() {
  return (
    <ContourBackground className="flex min-h-[28rem] w-full max-w-4xl flex-col items-start justify-end rounded-2xl border p-6 sm:p-10">
      <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        See the steep parts first
      </h3>
      <p className="mt-3 max-w-md text-pretty">
        Kite maps the weeks between today and launch day, so a hard one never comes as a surprise.
      </p>
      <a
        href="#start"
        className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 mt-6 inline-flex h-10 items-center rounded-full px-5 text-sm font-medium  transition-colors outline-none focus-visible:ring-[3px]"
      >
        Map your launch
      </a>
    </ContourBackground>
  )
}
