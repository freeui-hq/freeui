import { Magnetic } from "@/registry/freeui/ui/magnetic"

export default function MagneticDemo() {
  return (
    <div className="flex items-center gap-6">
      <Magnetic strength={0.4}>
        <button
          type="button"
          className="h-11 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-transform active:scale-[0.97]"
        >
          Hover around me
        </button>
      </Magnetic>
      <Magnetic strength={0.5}>
        <a
          href="https://github.com"
          aria-label="GitHub"
          className="grid size-11 place-items-center rounded-full border bg-background text-foreground transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
            <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
          </svg>
        </a>
      </Magnetic>
    </div>
  )
}
