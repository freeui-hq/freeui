"use client"

import * as React from "react"
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type BentoGalleryItem = {
  id: string
  title: string
  description?: string
  /** What the tile shows, filling it: an <img> with object-cover, a Next.js Image with fill, or any element. */
  media: React.ReactNode
  /** Two columns wide, two rows tall, or both. */
  span?: "wide" | "tall" | "large"
}

export interface BentoGalleryProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  items?: BentoGalleryItem[]
}

/** The open lightbox: which item, how it got there, and the shape of its tile. */
type Viewing = {
  index: number
  /** 0 straight after opening from a tile, 1 or -1 after moving to the next or previous item. */
  direction: -1 | 0 | 1
  /** Width over height of the item's tile. The lightbox keeps it, so the media grows without stretching. */
  ratio: number
}

const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** Pixels a swipe must travel, counting the flick, to move to another item. */
const SWIPE = 60

// Phones have one column, so only the tall span applies there and a large tile stays 4:3.
const spans = {
  wide: "sm:col-span-2",
  tall: "row-span-2",
  large: "sm:col-span-2 sm:row-span-2",
} as const

const photo = (name: string, alt: string) => (
  <img src={`/images/covers/${name}.webp`} alt={alt} loading="lazy" decoding="async" className="block size-full object-cover" />
)

const ITEMS: BentoGalleryItem[] = [
  {
    id: "fernhill",
    title: "Fernhill 3.0",
    description:
      "Six teams shipped a new app, a pricing change and a press launch on the same morning.",
    span: "large",
    media: photo("ferns", "Young fern fronds unfurling in soft morning light"),
  },
  {
    id: "northpeak",
    title: "Northpeak's first waitlist",
    description: "Two founders, one checklist and 4,000 sign-ups before the doors opened.",
    span: "wide",
    media: photo("mountain-ridge", "A mountain ridge above a sea of cloud at dawn"),
  },
  {
    id: "lumio",
    title: "Lumio for Android",
    description: "A staged rollout to twelve countries, planned one week at a time.",
    media: photo("frosted-sphere", "Warm light glowing through a frosted glass sphere"),
  },
  {
    id: "kestrel",
    title: "Kestrel developer docs",
    description: "New docs, a changelog and an internal launch for 300 engineers.",
    span: "tall",
    media: photo("kestrel-feathers", "Close-up of rust and cream kestrel feathers"),
  },
  {
    id: "brightline",
    title: "Brightline pricing",
    description: "New plans went live with every email, page and help article ready on the day.",
    media: photo("light-lines", "Sunlight falling through blinds in bright lines on a pale wall"),
  },
  {
    id: "tidewater",
    title: "Tidewater status page",
    description: "A public launch page that halved support tickets on launch day.",
    media: photo("shoreline", "Gentle waves running up a sandy shore, seen from above"),
  },
  {
    id: "parallax",
    title: "Parallax Summit",
    description: "Two days, forty speakers and one launch board for the whole event.",
    media: photo("paper-mountains", "Layers of cut paper hills in receding shades of violet"),
  },
]

/**
 * Stops the page, and any scrolling box the gallery sits in, from scrolling behind the lightbox.
 * Each keeps its scrollbar's space, so nothing shifts. Returns a function that undoes it.
 */
function lockScroll(from: HTMLElement) {
  const restores: (() => void)[] = []
  for (let node: HTMLElement | null = from; node; node = node.parentElement) {
    const element = node
    const isRoot = element === document.documentElement
    if (!isRoot && !/(auto|scroll|overlay)/.test(getComputedStyle(element).overflowY)) continue
    const { overflow, scrollbarGutter } = element.style
    if (element.scrollHeight > element.clientHeight) element.style.scrollbarGutter = "stable"
    element.style.overflow = "hidden"
    restores.push(() => {
      element.style.overflow = overflow
      element.style.scrollbarGutter = scrollbarGutter
    })
  }
  return () => restores.forEach((restore) => restore())
}

function IconButton({
  label,
  className,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "bg-background/80 text-foreground pointer-events-auto grid size-10 shrink-0 place-items-center rounded-full border shadow-xs backdrop-blur transition-colors outline-none",
        "hover:bg-muted focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        className
      )}
      {...props}
    />
  )
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A bento grid of covers in tiles of different sizes. A tile grows into a lightbox with its
 * title, description and a counter, where arrow keys, buttons and swipes move between items.
 */
export function BentoGallery({
  title = "Launches planned in Kite",
  description = "A few launches our customers ran this year. Open one for the story behind it.",
  items = ITEMS,
  className,
  ...props
}: BentoGalleryProps) {
  const [viewing, setViewing] = React.useState<Viewing | null>(null)
  // The tile that opened the lightbox. It gets focus back on close, and sits above its
  // neighbours while its cover shrinks back into it.
  const [opener, setOpener] = React.useState<number | null>(null)
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const tiles = React.useRef<(HTMLButtonElement | null)[]>([])
  const unlockScroll = React.useRef<(() => void) | null>(null)
  const swipeX = useMotionValue(0)
  const reduce = useReducedMotion() ?? false
  const baseId = React.useId()
  const isOpen = viewing !== null
  const current = viewing ? items[viewing.index] : undefined

  const ratioOf = React.useCallback((index: number) => {
    const rect = tiles.current[index]?.getBoundingClientRect()
    return rect && rect.height > 0 ? rect.width / rect.height : 4 / 3
  }, [])

  function show(index: number) {
    swipeX.jump(0)
    setOpener(index)
    setViewing({ index, direction: 0, ratio: ratioOf(index) })
  }

  // The ends wrap, so focus never lands on a disabled button.
  function go(step: 1 | -1) {
    if (!viewing) return
    const index = (viewing.index + step + items.length) % items.length
    swipeX.jump(0)
    setViewing({ index, direction: step, ratio: ratioOf(index) })
  }

  const hide = () => setViewing(null)

  // Runs once the closing animation is done: leave the top layer, let the page scroll again and
  // hand focus back to the tile.
  function finish() {
    dialogRef.current?.close()
    unlockScroll.current?.()
    unlockScroll.current = null
    if (opener !== null) tiles.current[opener]?.focus()
    setOpener(null)
  }

  // The content renders first, so showModal() finds the title and focuses the close button.
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!isOpen || !dialog || dialog.open) return
    unlockScroll.current = lockScroll(dialog)
    dialog.showModal()
  }, [isOpen])

  // A resize can change the tile's shape, and the lightbox follows it.
  React.useEffect(() => {
    if (!isOpen) return
    const onResize = () => setViewing((open) => open && { ...open, ratio: ratioOf(open.index) })
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [isOpen, ratioOf])

  // Next.js can hide a page with Activity, which cleans up effects but keeps the DOM: close the
  // lightbox then, or the page shown next is inert under it.
  React.useLayoutEffect(
    () => () => {
      unlockScroll.current?.()
      unlockScroll.current = null
      dialogRef.current?.close()
      setViewing(null)
      setOpener(null)
    },
    []
  )

  // Only the cover that came from a tile grows from it. Covers reached with next and previous
  // slide in, and with reduced motion everything only fades.
  const shared = !reduce && viewing?.direction === 0
  const chrome = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 8 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    exit: reduce ? { opacity: 0 } : { opacity: 0, y: 8 },
    transition: { duration: 0.3, ease: EASE },
  }

  return (
    <section data-slot="bento-gallery" className={cn("py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground mt-4 text-lg text-pretty">{description}</p>
          ) : null}
        </div>

        <div className="@container mt-12">
          <ul
            className="grid grid-cols-1 gap-4 [--cols:1] sm:grid-cols-2 sm:[--cols:2] lg:grid-cols-4 lg:[--cols:4]"
            // A row is three quarters of a column wide, so a single tile is 4:3 at every width.
            style={{
              gridAutoRows: "calc((100cqi - (var(--cols) - 1) * 1rem) / var(--cols) * 0.75)",
            }}
          >
            {items.map((item, index) => (
              <li
                key={item.id}
                className={cn(
                  "relative",
                  item.span && spans[item.span],
                  opener === index && "z-10"
                )}
              >
                <button
                  ref={(node) => {
                    tiles.current[index] = node
                  }}
                  type="button"
                  aria-haspopup="dialog"
                  aria-labelledby={`${baseId}-tile-${index}`}
                  onClick={() => show(index)}
                  className="group focus-visible:ring-ring/50 relative block size-full cursor-zoom-in rounded-[1rem] text-left outline-none focus-visible:ring-[3px]"
                >
                  <motion.span
                    layoutId={reduce ? undefined : `${baseId}-${item.id}`}
                    transition={{ layout: SPRING }}
                    className="bg-muted absolute inset-0 overflow-hidden"
                    style={{ borderRadius: 16 }}
                  >
                    <span className="block size-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none">
                      {item.media}
                    </span>
                    <span
                      aria-hidden
                      className="ring-foreground/10 pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset"
                    />
                  </motion.span>
                  <span
                    id={`${baseId}-tile-${index}`}
                    className={cn(
                      "bg-background/90 absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full px-3 py-1.5 text-sm font-medium shadow-sm backdrop-blur transition-opacity duration-300 motion-reduce:transition-none",
                      // Hidden while its cover is in the lightbox, so the cover returns with no
                      // label on top of it.
                      opener === index && "opacity-0"
                    )}
                  >
                    {item.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${baseId}-title`}
        aria-describedby={current?.description ? `${baseId}-description` : undefined}
        onCancel={(event) => {
          // Escape closes with the animation, not at once.
          event.preventDefault()
          hide()
        }}
        onClose={hide}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
          if (!step) return
          event.preventDefault()
          go(step)
        }}
        className="text-foreground fixed inset-0 m-0 size-auto max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent"
      >
        <AnimatePresence onExitComplete={finish}>
          {viewing && current ? (
            <div key="lightbox" className="relative size-full">
              <motion.div
                aria-hidden
                className="bg-background/85 absolute inset-0 backdrop-blur-xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                onClick={hide}
              />
              {/* Clicks fall through the empty space to the backdrop, which closes the lightbox. */}
              <div className="pointer-events-none relative flex h-full flex-col">
                <motion.div {...chrome} className="flex shrink-0 justify-end p-3 sm:p-5">
                  <IconButton label="Close" onClick={hide}>
                    <Icon d="m4 4 8 8m0-8-8 8" />
                  </IconButton>
                </motion.div>

                <figure className="flex min-h-0 flex-1 flex-col">
                  <div className="[container-type:size] grid min-h-0 flex-1 place-items-center px-4 max-sm:items-end sm:px-10">
                    <motion.div
                      style={{ x: swipeX }}
                      className="pointer-events-auto touch-pan-y touch-pinch-zoom select-none"
                      onPan={(event, info) => {
                        if (event.pointerType !== "mouse" && !reduce) swipeX.set(info.offset.x)
                      }}
                      onPanEnd={(event, info) => {
                        if (event.pointerType === "mouse") return
                        const distance = info.offset.x + info.velocity.x * 0.2
                        if (
                          Math.abs(info.offset.x) > Math.abs(info.offset.y) &&
                          Math.abs(distance) > SWIPE
                        ) {
                          go(distance < 0 ? 1 : -1)
                        } else {
                          animate(swipeX, 0, reduce ? { duration: 0 } : SPRING)
                        }
                      }}
                    >
                      <motion.div
                        key={current.id}
                        layoutId={shared ? `${baseId}-${current.id}` : undefined}
                        layoutCrossfade={false}
                        className="bg-muted relative overflow-hidden shadow-xl"
                        style={{
                          borderRadius: 24,
                          aspectRatio: viewing.ratio,
                          width: `min(100cqw, 100cqh * ${viewing.ratio})`,
                        }}
                        initial={
                          shared
                            ? false
                            : reduce
                              ? { opacity: 0 }
                              : { opacity: 0, x: viewing.direction * 48 }
                        }
                        animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
                        exit={
                          shared ? undefined : reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
                        }
                        transition={{
                          layout: SPRING,
                          x: SPRING,
                          default: { duration: 0.25, ease: EASE },
                        }}
                      >
                        {current.media}
                        <span
                          aria-hidden
                          className="ring-foreground/10 pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset"
                        />
                      </motion.div>
                    </motion.div>
                  </div>

                  <motion.figcaption
                    {...chrome}
                    className="pointer-events-auto mx-auto flex w-full max-w-2xl shrink-0 flex-col items-center gap-4 px-6 pt-5 pb-6 text-center sm:pb-8"
                  >
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, ease: EASE }}
                    >
                      <h2
                        id={`${baseId}-title`}
                        className="text-lg font-medium tracking-tight text-balance sm:text-xl"
                      >
                        {current.title}
                      </h2>
                      {current.description ? (
                        <p
                          id={`${baseId}-description`}
                          className="text-muted-foreground mt-1.5 line-clamp-3 text-sm text-pretty sm:text-base"
                        >
                          {current.description}
                        </p>
                      ) : null}
                    </motion.div>
                    {items.length > 1 ? (
                      <div className="flex items-center gap-3">
                        <IconButton label="Previous" onClick={() => go(-1)}>
                          <Icon d="m10 3.5-4.5 4.5 4.5 4.5" />
                        </IconButton>
                        <p
                          aria-hidden
                          className="text-muted-foreground min-w-16 text-center text-sm font-medium tabular-nums"
                        >
                          {viewing.index + 1} of {items.length}
                        </p>
                        <IconButton label="Next" onClick={() => go(1)}>
                          <Icon d="m6 3.5 4.5 4.5-4.5 4.5" />
                        </IconButton>
                      </div>
                    ) : null}
                  </motion.figcaption>
                </figure>

                <p className="sr-only" aria-live="polite" aria-atomic="true">
                  {`${current.title}, ${viewing.index + 1} of ${items.length}`}
                </p>
              </div>
            </div>
          ) : null}
        </AnimatePresence>
      </dialog>
    </section>
  )
}
