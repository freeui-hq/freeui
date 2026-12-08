import { AnimatedTooltip } from "@/registry/freeui/ui/animated-tooltip"

const TOOLS = [
  { label: "Bold", shortcut: "⌘B", side: "left", icon: "M7 5h5.5a3.5 3.5 0 0 1 0 7H7zm0 7h6.5a3.5 3.5 0 0 1 0 7H7z" },
  { label: "Italic", shortcut: "⌘I", side: "top", icon: "M19 4h-9m4 16H5m10-16L9 20" },
  { label: "Underline", shortcut: "⌘U", side: "bottom", icon: "M6 4v6a6 6 0 0 0 12 0V4M4 20h16" },
  { label: "Link", shortcut: "⌘K", side: "right", icon: "M9 17H7A5 5 0 0 1 7 7h2m6 0h2a5 5 0 0 1 0 10h-2m-7-5h8" },
] as const

export default function AnimatedTooltipDemo() {
  return (
    <>
      <p className="absolute top-3 right-4 text-xs text-muted-foreground">
        <AnimatedTooltip content="Last edited by Ines, 2 minutes ago">Saved</AnimatedTooltip>
      </p>
      <div
        role="group"
        aria-label="Formatting"
        className="flex items-center gap-1 rounded-full border bg-background p-1 shadow-xs"
      >
        {TOOLS.map((tool) => (
          <AnimatedTooltip
            key={tool.label}
            side={tool.side}
            content={
              <>
                {tool.label}
                <kbd className="ml-2 font-sans opacity-70">{tool.shortcut}</kbd>
              </>
            }
          >
            <button
              type="button"
              aria-label={tool.label}
              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="size-4"
              >
                <path d={tool.icon} />
              </svg>
            </button>
          </AnimatedTooltip>
        ))}
      </div>
    </>
  )
}
