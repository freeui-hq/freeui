import { Draggable } from "@/registry/freeui/ui/draggable"

export default function DraggableDemo() {
  return (
    <div className="bg-muted/40 relative flex h-60 w-full max-w-md items-center justify-center gap-4 rounded-2xl border border-dashed p-4">
      <p className="text-muted-foreground pointer-events-none absolute bottom-3 left-4 text-xs">
        Launch board
      </p>
      <Draggable aria-label="Note: Book the launch room" className="rounded-lg">
        <div className="bg-card text-card-foreground flex w-36 flex-col gap-2 rounded-lg border p-3 shadow-sm">
          <p className="text-muted-foreground text-xs">Note · Hana</p>
          <p className="text-sm font-medium text-balance">Book the launch room for Thursday</p>
        </div>
      </Draggable>
      <Draggable returnToOrigin aria-label="Sticker: Ship it" className="rounded-full">
        <span className="bg-primary text-primary-foreground flex size-16 items-center justify-center rounded-full text-xs font-semibold shadow-sm">
          Ship it
        </span>
      </Draggable>
    </div>
  )
}
