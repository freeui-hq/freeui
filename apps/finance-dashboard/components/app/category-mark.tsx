import { CircleDollarSign } from "lucide-react"

import { categories, type Category } from "@/lib/categories"
import { cn } from "@/lib/utils"

/** A category's icon in a soft circle. Decoration: the category is always written beside it. */
export function CategoryMark({ category, className }: { category: string; className?: string }) {
  const Icon = categories[category as Category]?.icon ?? CircleDollarSign
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full",
        // Money that only moved between your own accounts is quieter than money that came or went.
        category === "Transfers" ? "bg-muted text-muted-foreground" : "bg-accent text-accent-foreground",
        className
      )}
    >
      <Icon className="size-4" strokeWidth={1.75} />
    </span>
  )
}
