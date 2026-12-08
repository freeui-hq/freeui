import { GridBackground } from "@/registry/freeui/ui/grid-background"

export default function GridBackgroundDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className="relative isolate flex h-64 items-end overflow-hidden rounded-2xl border bg-background p-5">
        <GridBackground fade="top" />
        <p className="text-sm font-medium">Lines, fading from the top</p>
      </div>
      <div className="relative isolate flex h-64 items-end overflow-hidden rounded-2xl border bg-background p-5">
        <GridBackground variant="dots" size={20} fade="center" />
        <p className="text-sm font-medium">Dots, fading from the centre</p>
      </div>
    </div>
  )
}
