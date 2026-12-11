import * as React from "react"

/**
 * Calls back when something outside an element is pressed, while `active`. A chart uses it to let go
 * of what was tapped: blur is not enough, as iOS keeps the focus when plain text is tapped.
 */
export function useTapOutside(ref: React.RefObject<HTMLElement | null>, active: boolean, onTap: () => void) {
  const tapped = React.useEffectEvent(onTap)
  React.useEffect(() => {
    if (!active) return
    function onPointerDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) tapped()
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [ref, active])
}
