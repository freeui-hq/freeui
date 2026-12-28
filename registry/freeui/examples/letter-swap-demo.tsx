import { LetterSwap } from "@/registry/freeui/ui/letter-swap"

export default function LetterSwapDemo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <nav aria-label="Main" className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
        {["Product", "Templates", "Pricing", "Changelog"].map((label) => (
          <a
            key={label}
            href={`#${label.toLowerCase()}`}
            className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <LetterSwap>{label}</LetterSwap>
          </a>
        ))}
      </nav>
      <button
        type="button"
        className="h-10 rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-5 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98]"
      >
        <LetterSwap>Plan your launch</LetterSwap>
      </button>
    </div>
  )
}
