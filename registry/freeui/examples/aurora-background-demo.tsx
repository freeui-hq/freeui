import { AuroraBackground } from "@/registry/freeui/ui/aurora-background"

export default function AuroraBackgroundDemo() {
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border bg-background px-6 text-center">
      <AuroraBackground />
      <p className="text-4xl font-semibold tracking-tight">Light, not noise.</p>
      <p className="max-w-sm text-muted-foreground">
        Three soft lights drift behind the content, tinted from your theme colour.
      </p>
    </div>
  )
}
