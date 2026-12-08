import { ScrambleText } from "@/registry/freeui/ui/scramble-text"

export default function ScrambleTextDemo() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <ScrambleText as="p" trigger="mount" delay={0.3} className="font-mono text-3xl font-semibold tracking-tight">
        LAUNCH CONFIRMED
      </ScrambleText>
      <ScrambleText trigger="hover" speed={30} className="cursor-default font-mono text-sm text-muted-foreground">
        Hover to decode again
      </ScrambleText>
    </div>
  )
}
