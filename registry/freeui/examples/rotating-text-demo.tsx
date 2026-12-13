import { RotatingText } from "@/registry/freeui/ui/rotating-text"

export default function RotatingTextDemo() {
  return (
    <div className="flex max-w-lg flex-col items-center gap-3 text-center">
      <p className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Plan <RotatingText words={["launches", "releases", "events", "price changes"]} className="text-primary" />{" "}
        in one place
      </p>
      <p className="text-sm text-muted-foreground">Kite keeps the dates, owners and checklists together.</p>
    </div>
  )
}
