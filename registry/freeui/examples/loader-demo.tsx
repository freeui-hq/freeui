import { Loader, type LoaderVariant } from "@/registry/freeui/ui/loader"

const variants: LoaderVariant[] = ["dots", "bars", "ring", "pulse"]

export default function LoaderDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8">
      <div className="grid w-full grid-cols-4 gap-3">
        {variants.map((variant) => (
          <div key={variant} className="flex flex-col items-center gap-2">
            <div className="bg-card text-foreground grid aspect-square w-full max-w-20 place-items-center rounded-xl border text-2xl">
              <Loader variant={variant} />
            </div>
            <span className="text-muted-foreground font-mono text-xs">{variant}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled
        className="bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium disabled:opacity-80"
      >
        <Loader variant="ring" label="Publishing the plan" />
        Publishing…
      </button>
    </div>
  )
}
