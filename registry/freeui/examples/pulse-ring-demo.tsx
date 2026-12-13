import { PulseRing } from "@/registry/freeui/ui/pulse-ring"

export default function PulseRingDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-10">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="bg-background inline-flex items-center gap-2.5 rounded-full border px-3 py-1.5 text-sm font-medium shadow-xs">
          <PulseRing size="0.5rem" color="var(--destructive)" />
          Live: Kite launch stream
        </span>
        <span className="text-muted-foreground inline-flex items-center gap-2.5 text-sm">
          <PulseRing size="0.5rem" count={1} color="var(--muted-foreground)" />
          Recording
        </span>
      </div>
      <div className="bg-muted/50 relative h-32 w-full overflow-hidden rounded-xl border">
        {/* A plain street grid stands in for a map. */}
        <div className="absolute inset-0 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:32px_32px]" />
        <div className="absolute top-1/2 left-[58%] -translate-1/2">
          <PulseRing size="0.875rem" count={3} spread={4} duration={3} label="Launch venue" className="ring-background ring-2 rounded-full" />
        </div>
        <span className="bg-background absolute bottom-2 left-2 rounded-md border px-2 py-1 text-xs shadow-xs">
          Launch venue · Pier 4
        </span>
      </div>
    </div>
  )
}
