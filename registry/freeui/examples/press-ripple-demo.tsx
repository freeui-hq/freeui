import { PressRipple } from "@/registry/freeui/ui/press-ripple"

const button =
  "inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function PressRippleDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <PressRipple className={`${button} bg-primary text-primary-foreground`}>
        Publish plan
      </PressRipple>
      <PressRipple className={`${button} bg-background text-foreground hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 border`}>
        Save draft
      </PressRipple>
      <PressRipple asChild>
        <a href="#timeline" className={`${button} text-muted-foreground hover:text-foreground`}>
          View timeline
        </a>
      </PressRipple>
    </div>
  )
}
