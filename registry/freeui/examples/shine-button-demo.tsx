import { ShineButton } from "@/registry/freeui/ui/shine-button"

export default function ShineButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ShineButton>Start for free</ShineButton>
      <ShineButton asChild>
        <a href="#pricing">See pricing</a>
      </ShineButton>
    </div>
  )
}
