import { TiltCard } from "@/registry/freeui/ui/tilt-card"

export default function TiltCardDemo() {
  return (
    <TiltCard className="w-80 overflow-hidden p-6">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-70"
        style={{
          background:
            "radial-gradient(120% 90% at 100% 0%, color-mix(in oklch, var(--primary) 22%, transparent), transparent 60%)",
        }}
      />
      <p className="text-sm text-muted-foreground">Launch pass</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">Spring release</p>
      <div className="mt-10 flex items-end justify-between text-sm">
        <div>
          <p className="text-muted-foreground">Ships</p>
          <p className="font-medium">Thursday, 10:00</p>
        </div>
        <div className="text-right">
          <p className="text-muted-foreground">Tasks</p>
          <p className="font-medium tabular-nums">34 of 41</p>
        </div>
      </div>
    </TiltCard>
  )
}
