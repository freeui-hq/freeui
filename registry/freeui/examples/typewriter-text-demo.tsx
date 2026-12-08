import { TypewriterText } from "@/registry/freeui/ui/typewriter-text"

export default function TypewriterTextDemo() {
  return (
    <div className="flex max-w-lg flex-col items-center gap-6 text-center">
      <p className="text-3xl font-semibold tracking-tight text-balance">
        Launch plans for{" "}
        <TypewriterText phrases={["product teams", "agencies", "open source", "your next release"]} reserveWidth />
      </p>
      <p className="w-full rounded-2xl border bg-background px-4 py-3 text-left text-sm text-muted-foreground shadow-xs">
        <TypewriterText
          label=""
          phrases={["Plan a pricing change for Friday…", "Draft the changelog for v3.2…", "Invite fifty beta testers…"]}
        />
      </p>
    </div>
  )
}
