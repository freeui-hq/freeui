"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { animate, useMotionValue, useReducedMotion, type MotionValue } from "motion/react"

import { cn } from "@/lib/utils"

/** What goes in a dialog. A function is handed a way to close it. */
type Slot = React.ReactNode | ((close: () => void) => React.ReactNode)

/** What every dialog takes, however it moves. */
export interface ModalProps extends Omit<React.ComponentProps<"div">, "ref" | "role" | "title" | "children"> {
  /** The button that opens it: one element. Leave it out to open it through `open`. */
  trigger?: React.ReactElement
  title: React.ReactNode
  /** A quieter line under the title. */
  description?: React.ReactNode
  /** It scrolls when there is too much of it. */
  children?: Slot
  /** Buttons that stay in view at the bottom. */
  footer?: Slot
  /** Controlled: whether it is open. */
  open?: boolean
  /** Uncontrolled: whether it starts open. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** A request is under way: Escape, the backdrop and Close do nothing until it ends. */
  locked?: boolean
}

/** What the parts of a dialog that is in the page need to know. */
export interface ModalState {
  id: string
  /** The id of the button that opens it. */
  triggerId: string
  /** False while it goes away. */
  open: boolean
  locked: boolean
  close: () => void
  /** It has gone. */
  onGone: () => void
}

type TriggerProps = {
  id?: string
  onClick?: React.MouseEventHandler<HTMLElement>
  "aria-haspopup"?: "dialog"
}

export const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
const FADE = { duration: 0.15 } as const
/** Something to fill in, apart from the hidden ones that some components keep for a form. */
const FIELD =
  ":is(input, select, textarea, [role='combobox'], [role='checkbox'], [role='radio'], [role='switch']):not([type='hidden'], :disabled, [aria-hidden='true'], [tabindex='-1'])"

/** Where focus goes in a dialog: to its first field, or else to what scrolls in it, or else to the dialog. */
function focusOn(dialog: HTMLElement) {
  const field = Array.from(dialog.querySelectorAll<HTMLElement>(FIELD)).find((element) => element.getClientRects().length)
  const target = field ?? dialog.querySelector<HTMLElement>("[data-slot='modal-body']") ?? dialog
  target.focus({ preventScroll: true })
}

const subscribeNothing = () => () => {}

/** The server has no page to put a dialog in. */
function InBrowser({ children }: { children: React.ReactNode }) {
  return React.useSyncExternalStore(subscribeNothing, () => true, () => false) ? children : null
}

interface ModalRootProps extends Pick<ModalProps, "trigger" | "open" | "defaultOpen" | "onOpenChange" | "locked"> {
  /** Draws the dialog, called only while there is one to see. */
  children: (modal: ModalState) => React.ReactNode
}

/** The button of a dialog, and whether it is open. Closed, it is no more than the button. */
export function Modal({ trigger, open, defaultOpen = false, onOpenChange, locked = false, children }: ModalRootProps) {
  const id = React.useId()
  const [internal, setInternal] = React.useState(defaultOpen)
  const isOpen = open ?? internal
  // It stays until it has gone back to where it came from.
  const [isThere, setIsThere] = React.useState(isOpen)
  if (isOpen && !isThere) setIsThere(true)

  function change(next: boolean) {
    setInternal(next)
    if (next !== isOpen) onOpenChange?.(next)
  }

  // From a Server Component it may come as a promise of an element, which this opens.
  const [button] = React.Children.toArray(trigger) as React.ReactElement<TriggerProps>[]
  const own = button?.props
  const triggerId = own?.id ?? `${id}-trigger`

  return (
    <>
      {button
        ? React.cloneElement(button, {
            id: triggerId,
            "aria-haspopup": "dialog",
            onClick: (event) => {
              own?.onClick?.(event)
              if (!event.defaultPrevented) change(true)
            },
          })
        : null}
      {isThere ? (
        <InBrowser>
          {children({
            id,
            triggerId,
            open: isOpen,
            locked,
            close: () => {
              if (!locked) change(false)
            },
            onGone: () => {
              change(false)
              setIsThere(false)
            },
          })}
        </InBrowser>
      ) : null}
    </>
  )
}

/** What toasts show in: FreeUI's own, sonner's, Radix's and Base UI's all go by this name. */
const TOASTS = ":is(section, [role='region'])[aria-label^='Notifications']"

/** The dialogs that are open, the one in front last. */
const dialogs: HTMLElement[] = []
/** What is out of reach behind it. */
let behind: Element[] = []
let unlockPage: (() => void) | undefined

/**
 * Puts all there is out of reach, apart from the dialog in front and toasts. What comes later is
 * within reach: shadcn/ui puts the list of a select in the dialog at the end of the page, for one.
 * That is why this is no native modal dialog, which would be in front of that as well.
 */
function keepBehind() {
  for (const element of behind) element.removeAttribute("inert")
  behind = []
  const front = dialogs.at(-1)
  if (!front) return
  const kept = [front, ...document.querySelectorAll(TOASTS)]
  function sweep(parent: Element) {
    for (const element of parent.children) {
      if (kept.includes(element) || element.hasAttribute("inert")) continue
      if (kept.some((each) => element.contains(each))) sweep(element)
      else {
        element.setAttribute("inert", "")
        behind.push(element)
      }
    }
  }
  sweep(document.body)
}

/** Stops the page from scrolling. A scrollbar that takes up room leaves as much of it, so that nothing shifts. */
function lockPage() {
  const page = document.documentElement
  const { overflow, scrollbarGutter, paddingInlineEnd } = page.style
  const width = page.offsetWidth
  if (window.innerWidth > page.clientWidth) page.style.scrollbarGutter = "stable"
  page.style.overflow = "hidden"
  // Chrome keeps no room for one that the site has styled.
  if (page.offsetWidth > width) page.style.paddingInlineEnd = `${page.offsetWidth - width}px`
  return () => {
    Object.assign(page.style, { overflow, scrollbarGutter, paddingInlineEnd })
  }
}

function arrive(dialog: HTMLElement) {
  if (dialogs.includes(dialog)) return
  if (!dialogs.length) unlockPage = lockPage()
  dialogs.push(dialog)
  keepBehind()
}

function leave(dialog: HTMLElement) {
  if (!dialogs.includes(dialog)) return
  dialogs.splice(dialogs.indexOf(dialog), 1)
  keepBehind()
  if (!dialogs.length) unlockPage?.()
}

/** Whether a field or a button in a dialog has a list or a panel open in front of it. */
function isBusy(dialog: HTMLElement) {
  const owners = dialog.querySelectorAll("[aria-expanded='true']:is([aria-haspopup], [role='combobox'])")
  return Array.from(owners).some((owner) => {
    const opened = document.getElementById(owner.getAttribute("aria-controls") ?? "")
    if (!opened || !dialog.contains(opened)) return true
    // One that is in the dialog for good, as in a command palette, is not in front of it.
    const panel = opened.closest("[popover]")
    return panel !== null && panel !== dialog && dialog.contains(panel)
  })
}

/** A dialog of Radix that this one was opened from, which is out of reach now. */
const RADIX = ":is([inert], [inert] *):is([role='dialog'], [role='alertdialog'])[data-state='open']"

/**
 * React hands events on to whatever the trigger sits in, such as a row that opens when it is
 * pressed. They are not meant for it. The page itself still hears them.
 */
function keepIn(event: React.SyntheticEvent) {
  event.isPropagationStopped = () => true
}

/** A hairline under the header and over the footer while there is more to scroll to. At the end, what scrolls covers it. */
const EDGES = [
  "linear-gradient(var(--popover) 0 0) top / 100% 3px no-repeat local",
  "linear-gradient(var(--popover) 0 0) bottom / 100% 3px no-repeat local",
  "linear-gradient(var(--border) 0 0) top / 100% 1px no-repeat",
  "linear-gradient(var(--border) 0 0) bottom / 100% 1px no-repeat",
].join()

export interface ModalDialogProps
  extends Omit<ModalProps, "trigger" | "open" | "defaultOpen" | "onOpenChange" | "locked"> {
  modal: ModalState
  /** Goes from 0 to 1 as it opens, and back as it closes. */
  shown: MotionValue<number>
  /** Puts the content in a panel that follows `shown`. */
  panel: (content: React.ReactNode) => React.ReactNode
}

/**
 * The whole screen, with the page dimmed and out of reach behind it, and the content of the dialog:
 * a header and a footer that stay while the rest scrolls. How the panel in it moves is up to `panel`.
 */
export function ModalDialog({
  modal: { id, triggerId, open, locked, close, onGone },
  shown,
  panel,
  title,
  description,
  children,
  footer,
  className,
  onPointerDown,
  onClick,
  onKeyDown,
  onSubmit,
  ...props
}: ModalDialogProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const pressedOutside = React.useRef(false)
  // Whether a press began while a list or a panel of something in it was open.
  const busy = React.useRef(false)
  // What had focus before, and gets it back.
  const before = React.useRef<Element | null>(null)
  const reduce = useReducedMotion()
  // At the end of the page, unless the button is in something in front of that already, such as a
  // popover. Then it goes in there, and in front in the same way.
  const [home] = React.useState(() => {
    const button = document.getElementById(triggerId)
    return (button ? button.closest("[popover], dialog[open]") : document.activeElement?.closest("dialog[open]")) ?? document.body
  })
  const latest = React.useRef({ close, onGone })
  React.useLayoutEffect(() => {
    latest.current = { close, onGone }
  })

  React.useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const focused = document.activeElement
    if (focused !== document.body && !dialog.contains(focused)) before.current = focused
    dialog.style.display = ""
    if (dialog.popover && !dialog.matches(":popover-open")) dialog.showPopover()
    arrive(dialog)
    const state = latest
    return () => {
      leave(dialog)
      // Next.js keeps a page that is left. Nothing of this may be there on the next one, nor on the
      // way back. Strict Mode comes through here as well, and goes on at once.
      dialog.style.display = "none"
      queueMicrotask(() => {
        if (dialog.isConnected && dialog.style.display === "none") state.current.onGone()
      })
    }
  }, [])

  React.useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open) {
      arrive(dialog)
      focusOn(dialog)
    }
    const dim = (value: number) => {
      dialog.style.backgroundColor = `rgb(0 0 0 / ${0.4 * Math.min(1, value)})`
    }
    dim(shown.get())
    const unsubscribe = shown.on("change", dim)
    // It is gone once it is back where it came from, however the spring would go on.
    const check = () => {
      if (open || shown.get() > 0 || !dialogs.includes(dialog)) return
      leave(dialog)
      const back = document.getElementById(triggerId) ?? before.current
      if (back instanceof HTMLElement) back.focus({ preventScroll: true })
      latest.current.onGone()
    }
    const animation = animate(shown, open ? 1 : 0, {
      ...(reduce ? FADE : SPRING),
      onUpdate: check,
      onComplete: check,
    })
    return () => {
      unsubscribe()
      animation.stop()
    }
  }, [open, reduce, shown, triggerId])

  React.useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const listening = new AbortController()
    const { signal } = listening
    const page = document.documentElement
    const isIn = ({ target }: Event) => dialog.contains(target as Node)
    const isEscape = (event: KeyboardEvent) =>
      event.key === "Escape" &&
      !event.isComposing &&
      dialogs.at(-1) === dialog &&
      (isIn(event) || event.target === document.body) &&
      !isBusy(dialog)
    let held: Event | undefined

    // What is in it hears the key first, and may take it. Then it closes the dialog and goes no
    // further, or it would also close one of another library that this was opened from. Radix hears
    // it before anyone, and leaves alone what has been taken.
    window.addEventListener(
      "keydown",
      (event) => {
        if (!isEscape(event) || event.defaultPrevented || !document.querySelector(RADIX)) return
        event.preventDefault()
        held = event
      },
      { signal, capture: true }
    )
    page.addEventListener(
      "keydown",
      (event) => {
        if (!isEscape(event)) return
        event.stopPropagation()
        if (event.defaultPrevented && event !== held) return
        event.preventDefault()
        latest.current.close()
      },
      { signal }
    )
    // A library that keeps the page from scrolling would keep the dialog from it, too.
    for (const type of ["wheel", "touchmove"]) {
      page.addEventListener(type, (event) => isIn(event) && event.stopPropagation(), { signal, passive: true })
    }
    window.addEventListener(
      "pointerdown",
      () => {
        busy.current = isBusy(dialog)
      },
      { signal, capture: true }
    )
    return () => listening.abort()
  }, [])

  // A phone's keyboard covers the page rather than making it shorter, so stay out from under it.
  React.useEffect(() => {
    const dialog = ref.current
    const view = window.visualViewport
    if (!dialog || !view) return
    const update = () => {
      const covered = dialog.getBoundingClientRect().bottom - view.offsetTop - view.height
      dialog.style.paddingBottom = view.scale === 1 && covered > 1 ? `${covered}px` : ""
    }
    update()
    view.addEventListener("resize", update)
    view.addEventListener("scroll", update)
    return () => {
      view.removeEventListener("resize", update)
      view.removeEventListener("scroll", update)
    }
  }, [])

  const body = typeof children === "function" ? children(close) : children
  const buttons = typeof footer === "function" ? footer(close) : footer

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      popover={home === document.body ? undefined : "manual"}
      // On its way out, a second press on one of its buttons does not do the same thing twice.
      inert={!open}
      className={cn(
        "pointer-events-auto visible fixed inset-0 z-50 m-0 flex size-auto max-h-none max-w-none touch-pinch-zoom overflow-clip border-0 bg-transparent p-0 text-start text-base font-normal tracking-normal whitespace-normal text-popover-foreground normal-case transition-[padding-bottom] duration-200 outline-none motion-reduce:transition-none",
        className
      )}
      {...props}
      // A press that starts inside and ends outside, such as selecting text, is not a press outside.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        keepIn(event)
        // With a list open in it, a press outside only closes that.
        pressedOutside.current = event.target === event.currentTarget && !busy.current
      }}
      onClick={(event) => {
        onClick?.(event)
        keepIn(event)
        // The second click of a double-click on the button lands outside the dialog it opened.
        if (pressedOutside.current && event.target === event.currentTarget && event.detail < 2) close()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        keepIn(event)
      }}
      onSubmit={(event) => {
        onSubmit?.(event)
        keepIn(event)
      }}
    >
      {panel(
        // In a window too low for a part that scrolls, all of it does.
        <div
          data-slot="modal-content"
          className="flex min-h-0 flex-1 flex-col overscroll-contain rounded-[inherit] [@media(height<30rem)]:overflow-y-auto"
        >
          <div
            data-slot="modal-header"
            className="flex shrink-0 items-start gap-4 px-5 pt-5 pb-3 last:pb-5 sm:px-6 sm:pt-6 sm:last:pb-6"
          >
            <div className="min-w-0 flex-1">
              <h2 id={`${id}-title`} className="text-lg leading-6 font-semibold tracking-tight text-balance break-words">
                {title}
              </h2>
              {description ? (
                <p id={`${id}-description`} className="mt-1.5 text-sm text-pretty text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Close"
              aria-disabled={locked || undefined}
              onClick={close}
              className="relative -me-3 -mt-1 grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-40 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
                <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {body ? (
            <div
              data-slot="modal-body"
              tabIndex={-1}
              style={{ background: EDGES }}
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 text-sm outline-none last:rounded-b-[inherit] sm:px-6 [@media(height<30rem)]:flex-none [@media(height<30rem)]:overflow-visible",
                buttons ? "pb-2" : "pb-6"
              )}
            >
              {body}
            </div>
          ) : null}
          {buttons ? (
            <div
              data-slot="modal-footer"
              className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-5 pt-4 pb-5 sm:px-6 sm:pb-6"
            >
              {buttons}
            </div>
          ) : null}
        </div>
      )}
    </div>,
    home
  )
}

export interface MorphDialogProps extends ModalProps {
  /** Its width: 24, 32 or 42rem, where there is room. */
  size?: "sm" | "md" | "lg"
}

const WIDTH = { sm: "w-96", md: "w-lg", lg: "w-2xl" }

/** The trigger, as seen from the dialog: how far off it is, how much smaller, its corners next to the dialog's, and its colour. */
type Origin = { x: number; y: number; insetX: number; insetY: number; radius: number; ownRadius: number; color: string }

const radiusOf = (element: Element) => parseFloat(getComputedStyle(element).borderTopLeftRadius)

/** Where the dialog comes out of, or null when the trigger cannot be seen. */
function originOf(trigger: HTMLElement, box: HTMLElement): Origin | null {
  const at = trigger.getBoundingClientRect()
  const isSeen = at.width > 0 && at.bottom > 0 && at.right > 0 && at.top < innerHeight && at.left < innerWidth
  if (!isSeen) return null
  return {
    x: at.left + at.width / 2 - box.offsetLeft - box.offsetWidth / 2,
    y: at.top + at.height / 2 - box.offsetTop - box.offsetHeight / 2,
    insetX: (box.offsetWidth - at.width) / 2,
    insetY: (box.offsetHeight - at.height) / 2,
    radius: Math.min(radiusOf(trigger), at.width / 2, at.height / 2),
    ownRadius: radiusOf(box.lastElementChild!),
    color: getComputedStyle(trigger).backgroundColor,
  }
}

/** Draws the dialog on its way out of the trigger, or back. `shown` is 0 at the trigger and 1 in its place. */
function draw(box: HTMLElement, shown: number, from: Origin) {
  const frame = box.firstElementChild as HTMLElement
  const tint = frame.firstElementChild as HTMLElement
  const panel = box.lastElementChild as HTMLElement
  const left = 1 - shown
  // The spring goes a little past its end. The frame stops there.
  const cut = Math.max(0, left)
  const [insetX, insetY] = [from.insetX * cut, from.insetY * cut]
  const radius = from.radius * cut + from.ownRadius * (1 - cut)
  box.style.translate = `${from.x * left}px ${from.y * left}px`
  frame.style.inset = `${insetY}px ${insetX}px`
  frame.style.borderRadius = `${radius}px`
  tint.style.backgroundColor = from.color
  tint.style.opacity = `${1 - shown / 0.4}`
  // Cut just inside the frame, so that its border shows all the way.
  panel.style.clipPath = cut ? `inset(${insetY + 1}px ${insetX + 1}px round ${Math.max(0, radius - 1)}px)` : "none"
  panel.style.opacity = `${(shown - 0.55) / 0.4}`
}

interface MorphPanelProps extends Omit<ModalDialogProps, "shown" | "panel">, Pick<MorphDialogProps, "size"> {}

function MorphPanel({ size = "md", className, modal, ...props }: MorphPanelProps) {
  const { triggerId, open } = modal
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const shown = useMotionValue(0)

  React.useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const trigger = reduce ? null : document.getElementById(triggerId)
    const from = trigger && originOf(trigger, box)
    const hide = (hidden: boolean) => {
      if (from) trigger.style.visibility = hidden ? "hidden" : ""
    }
    const update = (value: number) => {
      // On the way back, the button shows through at the end.
      hide(open || value > 0.1)
      box.style.opacity = `${from ? (open ? 1 : value / 0.1) : value}`
      if (from) draw(box, value, from)
      else if (!reduce) box.style.scale = `${0.96 + 0.04 * value}`
    }
    update(shown.get())
    const unsubscribe = shown.on("change", update)
    return () => {
      unsubscribe()
      hide(false)
    }
  }, [open, reduce, shown, triggerId])

  return (
    <ModalDialog
      data-slot="morph-dialog"
      {...props}
      modal={modal}
      shown={shown}
      className="items-center justify-center"
      panel={(content) => (
        <div ref={ref} className="relative m-4 flex max-h-[calc(100%-2rem)] min-w-0">
          {/* The outline, which starts at the size of the trigger and in its colour. */}
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl border bg-popover shadow-lg">
            <span className="absolute -inset-px rounded-[inherit] opacity-0" />
          </span>
          <div
            data-slot="morph-dialog-panel"
            className={cn("relative flex max-w-full flex-col rounded-2xl border bg-popover", WIDTH[size], className)}
          >
            {content}
          </div>
        </div>
      )}
    />
  )
}

/**
 * A dialog that grows out of the button that opens it and goes back into it, so that people see
 * where it came from and where it went. Its content is never stretched. With reduced motion, or
 * when the button is out of sight, it fades.
 */
export function MorphDialog({ trigger, open, defaultOpen, onOpenChange, locked, ...props }: MorphDialogProps) {
  return (
    <Modal {...{ trigger, open, defaultOpen, onOpenChange, locked }}>
      {(modal) => <MorphPanel {...props} modal={modal} />}
    </Modal>
  )
}
