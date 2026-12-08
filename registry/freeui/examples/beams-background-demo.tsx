import { BeamsBackground } from "@/registry/freeui/ui/beams-background"

export default function BeamsBackgroundDemo() {
  return (
    <div className="relative isolate flex min-h-80 w-full max-w-3xl flex-col items-center justify-center overflow-hidden rounded-2xl border bg-background px-6 py-16 text-center">
      <BeamsBackground />
      <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Launch day, lit properly</h3>
      <p className="mt-3 max-w-md text-pretty text-muted-foreground">
        Soft beams of your theme colour drift behind the words. They hold still for anyone who prefers less motion.
      </p>
    </div>
  )
}
