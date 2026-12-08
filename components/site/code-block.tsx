import { highlight } from "@/lib/highlight"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/freeui/ui/copy-button"

export async function CodeBlock({
  code,
  lang = "tsx",
  title,
  className,
  maxHeight = true,
}: {
  code: string
  lang?: "tsx" | "bash" | "json" | "css" | "md"
  title?: string
  className?: string
  maxHeight?: boolean
}) {
  const html = await highlight(code.trimEnd(), lang)

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-muted/50", className)}>
      {title ? (
        <div className="flex h-11 items-center border-b pr-12 pl-4 font-mono text-xs text-muted-foreground">
          {title}
        </div>
      ) : null}
      <CopyButton value={code} className={cn("absolute right-2 z-10", title ? "top-1.5" : "top-2")} />
      <div
        className={cn(
          "overflow-auto p-4 pr-12 font-mono text-sm leading-6 [&_pre]:font-mono [&_pre]:outline-none",
          maxHeight && "max-h-128"
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
