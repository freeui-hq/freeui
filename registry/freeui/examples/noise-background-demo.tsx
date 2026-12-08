import { NoiseBackground } from "@/registry/freeui/ui/noise-background"

export default function NoiseBackgroundDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <div className="relative isolate flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl border p-6">
        <NoiseBackground />
        <p className="text-lg font-semibold tracking-tight">Still grain</p>
        <p className="mt-1 text-sm text-muted-foreground">A glow from your theme colour, printed rather than painted.</p>
      </div>
      <div className="relative isolate flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl border bg-muted p-6">
        <NoiseBackground glow={false} grain={0.5} animated />
        <p className="text-lg font-semibold tracking-tight">Film grain</p>
        <p className="mt-1 text-sm text-muted-foreground">Grain alone, flickering, on a surface of your own.</p>
      </div>
    </div>
  )
}
