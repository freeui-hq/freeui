const base =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-[18px] text-sm font-medium whitespace-nowrap transition-[filter,background-color] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/** The site's main button: a key that catches the light from above. */
export const keyButton = `${base} bg-primary bg-linear-to-b from-white/20 to-transparent text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.25),0_1px_2px_oklch(0_0_0/0.3),0_8px_18px_-6px_oklch(0_0_0/0.35)] hover:brightness-110 dark:from-white/60 dark:to-black/10 dark:shadow-[inset_0_1px_0_oklch(1_0_0),inset_0_-1px_1px_oklch(0_0_0/0.16),0_1px_2px_oklch(0_0_0/0.5),0_8px_18px_-6px_oklch(0_0_0/0.6)] dark:hover:brightness-105`

/** The same key, quiet: for the choice beside the main one. */
export const quietButton = `${base} border-0 bg-card text-foreground shadow-lift hover:bg-accent`
