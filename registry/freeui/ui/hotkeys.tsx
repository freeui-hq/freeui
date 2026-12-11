"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* ─── Keys ──────────────────────────────────────────────────────────────────── */

const ALIASES: Record<string, string> = {
  esc: "escape",
  return: "enter",
  del: "delete",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  cmd: "meta",
  command: "meta",
  control: "ctrl",
  option: "alt",
  plus: "+",
}

/** The presses that some keys stand for, each a list of keys: "g i" is two presses, and "mod+enter" two keys in one. */
const parse = (keys: string) =>
  keys
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((press) => press.split(/\+(?=.)/).map((key) => ALIASES[key] ?? key))

const subscribeNothing = () => () => {}
const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)

/** What the key of an event goes by. */
function namesOf(event: KeyboardEvent) {
  const key = event.key.toLowerCase()
  if (key === "meta") return isApple() ? ["meta", "mod"] : ["meta"]
  if (key === "control") return isApple() ? ["ctrl"] : ["ctrl", "mod"]
  // Where it sits, for alphabets without Latin letters, for digits that take Shift to type, as in
  // French, and for Option on a Mac, which types marks.
  const place = /^(?:Key|Digit)(\w)$/.exec(event.code)?.[1]?.toLowerCase()
  const isOther = event.altKey || !/^[ -~]$/.test(event.key) || /^\d$/.test(place ?? "")
  return [key === " " ? "space" : key, ...(place && isOther ? [place] : [])]
}

function matches(press: string[], event: KeyboardEvent) {
  const key = press.at(-1) ?? ""
  if (!namesOf(event).includes(key)) return false
  const [mod, apple] = [press.includes("mod"), isApple()]
  // AltGr, which types marks on many keyboards, comes as Ctrl and Alt.
  const altGr = event.getModifierState("AltGraph")
  // On one keyboard or another, a mark such as ? takes Shift or Alt to type, and so does a digit.
  const isMark = /^[^\p{L}\p{N}]$/u.test(key) || (/^\d$/.test(key) && event.key === key)
  return (
    event.metaKey === (press.includes("meta") || (mod && apple)) &&
    (event.ctrlKey && !altGr) === (press.includes("ctrl") || (mod && !apple)) &&
    ((event.altKey && !altGr) === press.includes("alt") || (isMark && !press.includes("alt"))) &&
    (event.shiftKey === press.includes("shift") || (isMark && !press.includes("shift")))
  )
}

const NO_TYPING = ["checkbox", "radio", "range", "button", "submit", "reset", "color", "file", "image"]

/** Whether letters go into something: a field, or a list that finds what begins with them. */
function isTyping(event: Event) {
  const target = event.composedPath()[0]
  if (!(target instanceof HTMLElement)) return false
  if (target instanceof HTMLInputElement) return !NO_TYPING.includes(target.type)
  return (
    target.isContentEditable ||
    target.matches("textarea, select, [role='textbox'], [role='searchbox'], [role='combobox'], [role='spinbutton']") ||
    target.closest("[role='listbox'], [role='menu'], [role='menubar'], [role='tree']") !== null
  )
}

/** What Enter or Space presses. */
const PRESSABLE =
  "a[href], button, summary, input, :is([role='button'], [role='link'], [role='checkbox'], [role='radio'], [role='switch'], [role='tab'], [role='option'], [role^='menuitem'], [role='treeitem'])"

/** Whether the control that has focus uses the key itself, as Enter presses a button. */
function isTaken(event: KeyboardEvent) {
  const target = event.composedPath()[0]
  if (!(target instanceof Element) || event.metaKey || event.ctrlKey) return false
  if (event.key === "Enter" || event.key === " ") return target.closest(PRESSABLE) !== null
  return (
    event.key.startsWith("Arrow") &&
    target.matches("[type='radio'], [type='range'], audio, video, [role='radio'], [role='tab'], [role='slider']")
  )
}

const MODAL = "dialog:modal, [aria-modal='true'], [data-freeui-modal]"
const IN_FRONT = `${MODAL}, [role='dialog'], [role='alertdialog'], [role='menu'], [role='listbox']`

/** Whether a dialog or a menu is in front of what the keys belong to: the page, or something in a dialog. */
function isBehind(event: KeyboardEvent, owner?: Element | null) {
  const target = event.composedPath()[0]
  // The one that the key is pressed in, or the modal one that came last. Some keep theirs when it is closed.
  const front =
    (target instanceof Element && target.closest(IN_FRONT)) ||
    [...document.querySelectorAll(MODAL)].filter((modal) => modal.getClientRects().length).at(-1)
  return front ? !(owner && front.contains(owner)) : false
}

/* ─── useHotkeys ────────────────────────────────────────────────────────────── */

export interface HotkeyOptions {
  /** Turns them all off, which someone who dictates has to be able to do with single letters (WCAG 2.1.4). */
  enabled?: boolean
  /** Those that go on while they are held down, to move through a list: ["j", "k"]. The arrows always do. */
  repeat?: string[]
  /** For keys that belong to a dialog: the dialog, or anything in it. All others wait while one is open. */
  within?: React.RefObject<Element | null>
}

/** How soon the second key of two in a row has to come, in ms. */
const SOON = 1000
/** Presses that shortcuts have taken. Where several have the same keys, all of them run. */
const taken = new WeakSet<Event>()

/**
 * Runs something when keys are pressed: "j", "?", "shift+a", "mod+enter" with Cmd on a Mac and Ctrl
 * elsewhere, or "g i", one after the other. Not while someone types, unless it has mod, and not
 * while an input method composes or a dialog is open. Handlers may be new on every render.
 */
export function useHotkeys(
  bindings: Record<string, (event: KeyboardEvent) => void>,
  { enabled = true, repeat, within }: HotkeyOptions = {}
) {
  const latest = React.useRef({ bindings, repeat, within })
  React.useLayoutEffect(() => {
    latest.current = { bindings, repeat, within }
  })

  React.useEffect(() => {
    if (!enabled) return
    // The keys pressed so far of two in a row, and when.
    let typed: string[] = []
    let at = -Infinity

    function onKeyDown(event: KeyboardEvent) {
      const { bindings, repeat = [], within } = latest.current
      // Not what something else has taken, or an input method. Safari reports keyCode 229 for those,
      // not isComposing. Filling in a form can send one with no key at all.
      if (event.defaultPrevented && !taken.has(event)) return
      if (event.isComposing || event.keyCode === 229 || !event.key) return
      if (/^(shift|control|alt|altgraph|meta|capslock)$/i.test(event.key)) return
      if (isTaken(event) || isBehind(event, within?.current)) return
      const typing = isTyping(event)

      // As the next key of what came before, or else as the first.
      const starts = event.timeStamp - at < SOON && typed.length ? [typed, []] : [[]]
      for (const start of starts) {
        const found = Object.entries(bindings).flatMap(([keys, run]) => {
          const presses = parse(keys)
          const press = presses[start.length]
          if (!press || start.some((done, i) => done !== presses[i]?.join("+"))) return []
          if (typing && !press.some((key) => key === "mod" || key === "ctrl" || key === "meta")) return []
          return matches(press, event) ? { keys, press, run, isLast: presses.length === start.length + 1 } : []
        })
        const [first] = found
        if (!first) continue
        event.preventDefault()
        taken.add(event)
        typed = found.some(({ isLast }) => !isLast) ? [...start, first.press.join("+")] : []
        at = event.timeStamp
        const whole = found.find(({ isLast }) => isLast)
        if (whole && (!event.repeat || repeat.includes(whole.keys) || event.key.startsWith("Arrow"))) whole.run(event)
        return
      }
      typed = []
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enabled])
}

/* ─── Kbd ───────────────────────────────────────────────────────────────────── */

/** What stands on a key and how it is said, and where a Mac differs. */
type Key = { word: string; said?: string; mac?: string; saidMac?: string }

const KEYS: Record<string, Key> = {
  mod: { word: "Ctrl", said: "Control", mac: "⌘", saidMac: "Command" },
  ctrl: { word: "Ctrl", said: "Control", mac: "⌃" },
  meta: { word: "Win", said: "Windows", mac: "⌘", saidMac: "Command" },
  alt: { word: "Alt", mac: "⌥", saidMac: "Option" },
  shift: { word: "Shift", mac: "⇧" },
  enter: { word: "Enter", mac: "↵" },
  tab: { word: "Tab", mac: "⇥" },
  backspace: { word: "Backspace", mac: "⌫", saidMac: "Delete" },
  delete: { word: "Del", said: "Delete", mac: "⌦", saidMac: "Forward delete" },
  escape: { word: "Esc", said: "Escape" },
  space: { word: "Space" },
  pageup: { word: "PgUp", said: "Page up" },
  pagedown: { word: "PgDn", said: "Page down" },
  arrowup: { word: "↑", said: "Up" },
  arrowdown: { word: "↓", said: "Down" },
  arrowleft: { word: "←", said: "Left" },
  arrowright: { word: "→", said: "Right" },
  "?": { word: "?", said: "Question mark" },
  "/": { word: "/", said: "Slash" },
  ".": { word: ".", said: "Full stop" },
  ",": { word: ",", said: "Comma" },
  "+": { word: "+", said: "Plus" },
  "-": { word: "-", said: "Minus" },
  "[": { word: "[", said: "Left bracket" },
  "]": { word: "]", said: "Right bracket" },
}

const keyOf = (name: string): Key => KEYS[name] ?? { word: name.charAt(0).toUpperCase() + name.slice(1) }

/** Some keys in words: "Command Enter", "G then I". */
function say(keys: string, mac: boolean) {
  const word = (name: string) => {
    const { word, said = word, saidMac = said } = keyOf(name)
    return mac ? saidMac : said
  }
  return parse(keys)
    .map((press) => press.map(word).join(" "))
    .join(" then ")
}

// The keys that are down, each with what it goes by. One pair of listeners serves every cap on the page.
const held = new Map<string, string[]>()
const caps = new Set<() => void>()

function update() {
  for (const cap of caps) cap()
}

function onHold(event: KeyboardEvent) {
  if (!event.key) return
  const isModifier = /^(shift|control|alt|meta)$/i.test(event.key)
  // Letters that someone types are not shortcuts.
  if (event.isComposing || (isTyping(event) && !isModifier && !event.metaKey && !event.ctrlKey)) return
  const { code } = event
  if (!held.has(code)) {
    held.set(code, namesOf(event))
    update()
  }
  // While Command is down, a Mac does not say when another key is let go.
  if (event.metaKey && !isModifier) window.setTimeout(() => letGo(code), 200)
}

function letGo(code?: string) {
  if (code === undefined) held.clear()
  else held.delete(code)
  update()
}

const onLetGo = (event: KeyboardEvent) => letGo(event.code)
const onLeave = () => letGo()

function watch(cap: () => void) {
  if (!caps.size) {
    window.addEventListener("keydown", onHold, true)
    window.addEventListener("keyup", onLetGo, true)
    window.addEventListener("blur", onLeave)
  }
  caps.add(cap)
  return () => {
    caps.delete(cap)
    if (caps.size) return
    window.removeEventListener("keydown", onHold, true)
    window.removeEventListener("keyup", onLetGo, true)
    window.removeEventListener("blur", onLeave)
    held.clear()
  }
}

/** One key cap, which goes down while all of its keys are. */
function Cap({ names, children, ...props }: { names: string[]; children: React.ReactNode } & React.ComponentProps<"span">) {
  const down = React.useSyncExternalStore(
    watch,
    () => names.length > 0 && names.every((name) => [...held.values()].some((known) => known.includes(name))),
    () => false
  )
  return (
    <span
      data-down={down || undefined}
      className="mb-0.5 inline-grid h-5.5 min-w-6 place-items-center rounded-[0.375rem] border bg-background px-1.5 text-xs leading-none font-medium text-foreground shadow-[0_2px_0_var(--border)] transition-[translate,box-shadow,background-color] duration-75 data-down:translate-y-0.5 data-down:bg-muted data-down:shadow-none motion-reduce:transition-none"
      {...props}
    >
      {children}
    </span>
  )
}

export interface KbdProps extends Omit<React.ComponentProps<"kbd">, "children"> {
  /** The keys, as useHotkeys takes them: "mod+enter", "g i". Each gets a cap. */
  keys?: string
  /** What stands on the cap instead, such as "Esc" or an icon. On its own, text is also the key it goes down with. */
  children?: React.ReactNode
}

const FACE = "col-start-1 row-start-1 transition-opacity duration-150 motion-reduce:transition-none"

/** Keys drawn as caps of a keyboard, which go down when the real ones do. */
export function Kbd({ keys, children, className, ...props }: KbdProps) {
  // Not known until the page has hydrated, so a cap begins with the word, which anyone can read.
  const mac = React.useSyncExternalStore(subscribeNothing, isApple, () => false)

  return (
    <kbd
      data-slot="kbd"
      className={cn("relative inline-flex items-center gap-1 align-middle font-sans whitespace-nowrap", className)}
      {...props}
    >
      {keys ? <span className="sr-only">{say(keys, mac)}</span> : null}
      {children !== undefined ? (
        <Cap
          aria-hidden={keys ? true : undefined}
          names={parse(keys ?? (typeof children === "string" ? children : "")).flat().filter(Boolean)}
        >
          {children}
        </Cap>
      ) : (
        parse(keys ?? "").map((press, i) => (
          <React.Fragment key={i}>
            {i > 0 ? (
              <span aria-hidden className="text-xs text-muted-foreground">
                then
              </span>
            ) : null}
            {press.map((name) => {
              const { word, mac: sign } = keyOf(name)
              return (
                <Cap key={name} aria-hidden names={[name]}>
                  {/* Where a Mac has a sign of its own, the cap has room for both, so that nothing
                      moves when one gives way to the other. */}
                  <span className={cn(FACE, sign && mac && "opacity-0")}>{word}</span>
                  {sign ? <span className={cn(FACE, !mac && "opacity-0")}>{sign}</span> : null}
                </Cap>
              )
            })}
          </React.Fragment>
        ))
      )}
    </kbd>
  )
}

/* ─── HotkeySheet ───────────────────────────────────────────────────────────── */

export type HotkeyGroup = {
  title: string
  items: {
    /** As useHotkeys takes them. */
    keys: string
    /** What they do: "Next draft". */
    label: React.ReactNode
  }[]
}

export interface HotkeySheetProps extends Omit<React.ComponentProps<"dialog">, "open" | "title" | "children" | "ref"> {
  groups: HotkeyGroup[]
  /** Heading of the sheet. */
  title?: React.ReactNode
  /** Controlled: whether it is open. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** What opens and closes it. null leaves that to the app. */
  hotkey?: string | null
}

/** A dialog with all of an app's shortcuts, which ? opens and closes. */
export function HotkeySheet({
  groups,
  title = "Keyboard shortcuts",
  open: openProp,
  onOpenChange,
  hotkey = "?",
  className,
  onCancel,
  onClose,
  onClick,
  onPointerDown,
  ...props
}: HotkeySheetProps) {
  const id = React.useId()
  const [internal, setInternal] = React.useState(false)
  const open = openProp ?? internal
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const pressedBackdrop = React.useRef(false)

  function change(next: boolean) {
    if (next === open) return
    setInternal(next)
    onOpenChange?.(next)
  }

  useHotkeys(hotkey ? { [hotkey]: () => change(!open) } : {}, { within: dialogRef })

  // Next.js can hide a page with Activity, which cleans up effects but keeps the DOM: the modal
  // closes then, or the page shown next is inert under it.
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    if (!dialog.open) dialog.showModal()
    // To the sheet rather than the button that closes it.
    dialog.focus()
    return () => dialog.close()
  }, [open])
  React.useLayoutEffect(() => () => setInternal(false), [])

  return (
    <dialog
      ref={dialogRef}
      data-slot="hotkey-sheet"
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      {...props}
      onCancel={(event) => {
        onCancel?.(event)
        event.preventDefault()
        change(false)
      }}
      onClose={(event) => {
        onClose?.(event)
        if (open && !event.currentTarget.open) change(false)
      }}
      // A press that starts in the sheet and ends outside is not one outside.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        pressedBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        onClick?.(event)
        if (pressedBackdrop.current && event.target === event.currentTarget) change(false)
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-2xl border bg-popover p-0 text-start text-sm font-normal tracking-normal whitespace-normal text-popover-foreground normal-case shadow-lg outline-none",
        groups.length > 1 ? "max-w-2xl" : "max-w-md",
        "backdrop:bg-black/40 backdrop:transition-opacity backdrop:duration-200 starting:open:backdrop:opacity-0",
        "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:open:opacity-0 motion-safe:starting:open:[translate:0_0.5rem]",
        className
      )}
    >
      <div className="@container p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id={`${id}-title`} className="text-base font-semibold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => change(false)}
            className="relative -me-1.5 grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
              <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {/* Columns rather than a grid, so that groups of different lengths leave no holes. */}
        <div className={cn("gap-x-10", groups.length > 1 && "@lg:columns-2")}>
          {groups.map((group, index) => (
            <div key={group.title} role="group" aria-labelledby={`${id}-${index}`} className="break-inside-avoid pt-5">
              <h3 id={`${id}-${index}`} className="pb-1 text-xs font-medium text-muted-foreground">
                {group.title}
              </h3>
              <dl>
                {group.items.map(({ keys, label }) => (
                  <div key={keys} className="flex min-h-9 items-center justify-between gap-4">
                    <dt>{label}</dt>
                    <dd>
                      <Kbd keys={keys} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </dialog>
  )
}
