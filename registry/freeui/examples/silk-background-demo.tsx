import { SilkBackground } from "@/registry/freeui/ui/silk-background"

export default function SilkBackgroundDemo() {
  return (
    <SilkBackground className="text-primary-foreground flex min-h-[28rem] w-full max-w-4xl flex-col items-start justify-end rounded-2xl p-6 sm:p-10">
      <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Launch without a wrinkle
      </h3>
      <p className="mt-3 max-w-md text-pretty">
        Kite keeps the plan, the people and the dates in one place, so nothing bunches up at the
        end.
      </p>
      <a
        href="#start"
        className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 focus-visible:ring-primary-foreground/50 mt-6 inline-flex h-10 items-center rounded-full px-5 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]"
      >
        Start for free
      </a>
    </SilkBackground>
  )
}
