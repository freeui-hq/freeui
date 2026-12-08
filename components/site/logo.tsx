import { cn } from "@/lib/utils"

/** A price tag with nothing written on it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <path
        d="M17.4 3.5h8.1a3 3 0 0 1 3 3v8.1a3 3 0 0 1-.88 2.12L17.3 27.03a3 3 0 0 1-4.24 0l-8.1-8.1a3 3 0 0 1 0-4.24L15.28 4.38a3 3 0 0 1 2.12-.88Z"
        className="fill-primary"
      />
      <circle cx="22.6" cy="9.4" r="2.4" className="fill-background" />
    </svg>
  )
}
