"use client"

import * as React from "react"
import { AnimatePresence, frame, motion, useReducedMotion, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

export type Service = {
  id: string
  /** A word or two, set very large. */
  name: string
  /** A sentence that says what it is. */
  description: string
  /** What people get, a few words each. */
  includes: string[]
  /** How long it takes or what it costs. */
  note?: string
  /** Picture URL. Until it loads, or if it fails, a tint of the theme colour shows. */
  image?: string
}

export interface ServicesListProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  services?: Service[]
  /** Id of the service that starts open. */
  defaultOpen?: string
}

const EASE = [0.22, 1, 0.36, 1] as const
const FOLLOW = { stiffness: 220, damping: 28, mass: 0.6 }
/** The picture that follows the mouse, and the space it keeps from the word and the plus, in px. */
const PEEK = { width: 288, height: 216, gap: 32 }

const SERVICES: Service[] = [
  {
    id: "identity",
    name: "Identity",
    description:
      "A name, a mark and a way of writing that your team can use without asking us first.",
    includes: [
      "Name and logo",
      "Type and colour",
      "Voice and writing guide",
      "Templates for slides and posts",
    ],
    note: "Six weeks, from €18,000",
    image: "/images/covers/pencils.webp",
  },
  {
    id: "websites",
    name: "Websites",
    description:
      "A site that says what you do in one screen, loads quickly on an old phone and is yours to edit.",
    includes: [
      "Structure and copy",
      "Design for every screen",
      "Build and launch",
      "A morning of training",
    ],
    note: "Ten weeks, from €32,000",
    image: "/images/covers/paper-mountains.webp",
  },
  {
    id: "products",
    name: "Products",
    description:
      "We sit with your engineers until the screen people use every day needs no explaining.",
    includes: [
      "Interviews with the people who use it",
      "A prototype to click through",
      "Every screen and state",
      "Design review while you build",
    ],
    note: "Twelve weeks, or two days a week",
    image: "/images/covers/glass-bars.webp",
  },
  {
    id: "print",
    name: "Print",
    description: "Books, packaging and the sign over the door, followed all the way to the press.",
    includes: [
      "Packaging and labels",
      "Books and reports",
      "Signs and exhibitions",
      "Proofs checked at the printer",
    ],
    note: "Four to ten weeks, priced by the piece",
    image: "/images/covers/notebook.webp",
  },
  {
    id: "workshops",
    name: "Workshops",
    description:
      "One day with the people who decide, to agree what the work is for before anyone draws it.",
    includes: ["Interviews the week before", "A day in your studio or ours", "Two pages by Friday"],
    note: "One day, €4,500",
    image: "/images/covers/stepping-stones.webp",
  },
]

/**
 * What a studio does, as ruled rows of very large words. Each opens in place, one at a time, to a
 * sentence, what people get, how long it takes or what it costs, and a picture. Over a closed row,
 * that picture follows the mouse.
 */
export function ServicesList({
  title = "What we do",
  services = SERVICES,
  defaultOpen,
  className,
  ...props
}: ServicesListProps) {
  const baseId = React.useId()
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState<string | null>(defaultOpen ?? null)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [crowded, setCrowded] = React.useState(false)
  const list = React.useRef<HTMLDivElement>(null)
  const opening = React.useRef<HTMLButtonElement>(null)
  const x = useSpring(0, FOLLOW)
  const y = useSpring(0, FOLLOW)

  const Name = title ? "h3" : "h2"
  // With a row open or under the mouse, the others step back.
  const dimmed = (id: string) => (open ?? hovered) !== null && id !== open && id !== hovered
  // An open row shows its picture in full, so only a closed one sends it after the mouse.
  const peeked = hovered === open ? undefined : services.find((service) => service.id === hovered)
  const picture = reduce || crowded ? undefined : peeked?.image

  function follow(event: React.PointerEvent<HTMLElement>, id: string) {
    if (event.pointerType !== "mouse" || !list.current) return setHovered(null)
    const box = list.current.getBoundingClientRect()
    const word = event.currentTarget.querySelector("[data-word]")!.getBoundingClientRect()
    const plus = event.currentTarget.querySelector("[data-plus]")!.getBoundingClientRect()
    // The space between the two, whichever way the page reads.
    const from = Math.min(word.right, plus.right) + PEEK.gap
    const to = Math.max(word.left, plus.left) - PEEK.gap - PEEK.width
    // Beside a long name the picture may not fit, and then there is none.
    setCrowded(to < from)
    const left = Math.min(Math.max(event.clientX - PEEK.width / 2, from), to) - box.left
    const top = event.clientY - PEEK.height / 2 - box.top
    if (picture) {
      x.set(left)
      y.set(top)
    } else {
      x.jump(left)
      y.jump(top)
    }
    setHovered(id)
  }

  // A row above closes as the next one opens, which can carry that one off the top of the screen.
  // So while it opens, the page scrolls just enough to keep it in view, unless the visitor scrolls.
  function keepInView() {
    // In a frame, such as a preview, it would move the page around the frame as well.
    if (window.self !== window.top) return
    opening.current?.scrollIntoView({ block: "nearest", behavior: "instant" })
  }

  React.useEffect(() => {
    const letGo = () => {
      opening.current = null
    }
    const ways = ["wheel", "touchmove", "keydown", "pointerdown"]
    for (const way of ways) window.addEventListener(way, letGo, { passive: true })
    return () => ways.forEach((way) => window.removeEventListener(way, letGo))
  }, [])

  return (
    <section
      data-slot="services-list"
      aria-label={title ? undefined : "Services"}
      aria-labelledby={title ? `${baseId}title` : undefined}
      className={cn("overflow-x-clip py-24 sm:py-32", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-6">
        {title ? (
          <h2 id={`${baseId}title`} className="text-muted-foreground mb-6">
            {title}
          </h2>
        ) : null}

        <div ref={list} className="relative">
          <ul className="border-b">
            {services.map((service) => {
              const isOpen = service.id === open
              const panelId = `${baseId}${service.id}`
              return (
                <li
                  key={service.id}
                  data-state={isOpen ? "open" : "closed"}
                  className="relative border-t"
                  onPointerEnter={(event) => follow(event, service.id)}
                  onPointerMove={(event) => follow(event, service.id)}
                  onPointerLeave={() => setHovered(null)}
                >
                  <Name className="text-[clamp(2.5rem,8vw,6rem)] leading-none font-medium tracking-[-0.045em]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={(event) => {
                        opening.current = event.currentTarget
                        setOpen(isOpen ? null : service.id)
                      }}
                      className={cn(
                        "group focus-visible:text-foreground focus-visible:ring-ring/50 -mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer scroll-my-4 items-center justify-between gap-[0.3em] rounded-md px-3 py-[0.2em] text-start transition-colors duration-500 outline-none focus-visible:ring-[3px] motion-reduce:transition-none",
                        dimmed(service.id) && "text-muted-foreground"
                      )}
                    >
                      <span
                        aria-hidden
                        className="bg-foreground absolute inset-x-0 -top-px h-px origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 group-aria-expanded:scale-x-100 motion-reduce:transition-none rtl:origin-right"
                      />
                      {/* The margin takes back the space letters carry before them, which shows at this size. */}
                      <span data-word className="-ms-[0.045em] min-w-0 [overflow-wrap:anywhere]">
                        {service.name}
                      </span>
                      <Plus />
                    </button>
                  </Name>
                  <motion.div
                    id={panelId}
                    inert={!isOpen}
                    initial={false}
                    animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE }}
                    onUpdate={() => isOpen && frame.postRender(keepInView)}
                    className="overflow-hidden"
                  >
                    <Panel service={service} />
                  </motion.div>
                </li>
              )
            })}
          </ul>

          <motion.div
            aria-hidden
            data-peek
            style={{ x, y, width: PEEK.width, height: PEEK.height }}
            className="pointer-events-none absolute top-0 left-0 z-10 hidden md:[@media(hover:hover)]:block"
          >
            <AnimatePresence>
              {picture ? (
                <motion.div
                  key={picture}
                  initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="absolute inset-0"
                >
                  <Picture src={picture} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Panel({ service }: { service: Service }) {
  return (
    <div className="grid gap-x-6 gap-y-10 pt-2 pb-10 sm:pt-4 sm:pb-16 md:grid-cols-12">
      <p className="text-xl leading-snug tracking-tight text-pretty sm:text-2xl md:col-span-5">
        {service.description}
      </p>
      <div
        className={
          service.image
            ? "md:col-span-5 md:row-start-2 md:self-end"
            : "md:col-span-6 md:col-start-7"
        }
      >
        <ul>
          {service.includes.map((item) => (
            <li key={item} className="border-t py-2.5">
              {item}
            </li>
          ))}
        </ul>
        {/* Ruled off like the total on a bill. */}
        {service.note ? (
          <p className="border-foreground border-t pt-2.5 font-medium">{service.note}</p>
        ) : null}
      </div>
      {service.image ? (
        // 4:3, or as tall as the words beside it when they run longer.
        <div className="relative before:block before:aspect-4/3 md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1">
          <Picture src={service.image} />
        </div>
      ) : null}
    </div>
  )
}

/** A photo above a tint of the theme colour, so a missing photo leaves the tint. */
function Picture({ src }: { src: string }) {
  return (
    <div className="from-primary/20 via-accent to-muted bg-background absolute inset-0 bg-linear-to-br">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${src}")` }}
      />
    </div>
  )
}

/** Turns into a minus as its row opens. */
function Plus() {
  return (
    <span
      aria-hidden
      data-plus
      className="relative size-[0.34em] shrink-0 transition-[rotate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90 group-aria-expanded:rotate-90 motion-reduce:transition-none"
    >
      <span className="absolute top-1/2 h-px w-full bg-current transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-aria-expanded:scale-x-0 motion-reduce:transition-none" />
      <span className="absolute left-1/2 h-full w-px bg-current" />
    </span>
  )
}
