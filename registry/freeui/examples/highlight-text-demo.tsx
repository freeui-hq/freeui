import { HighlightText } from "@/registry/freeui/ui/highlight-text"

export default function HighlightTextDemo() {
  return (
    <div className="flex max-w-md flex-col gap-4">
      <h3 className="text-2xl font-semibold tracking-tight text-balance">
        Launch day, <HighlightText>without the spreadsheet</HighlightText>
      </h3>
      <p className="text-muted-foreground">
        Kite collects every task, owner and deadline for a release in one plan.{" "}
        <HighlightText variant="underline" delay={0.3} className="text-foreground">
          When a date moves, everything that depends on it moves with it
        </HighlightText>
        , and the people involved hear about it once.
      </p>
    </div>
  )
}
