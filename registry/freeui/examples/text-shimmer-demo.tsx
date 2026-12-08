import { TextShimmer } from "@/registry/freeui/ui/text-shimmer"

export default function TextShimmerDemo() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-background px-4 py-3 shadow-xs">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      <TextShimmer className="text-sm font-medium">Generating your landing page…</TextShimmer>
    </div>
  )
}
