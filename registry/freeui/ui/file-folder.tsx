"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface FolderFile {
  id: string
  name: string
}

export interface FileFolderProps extends Omit<React.ComponentProps<"label">, "children"> {
  /** What is in the folder, oldest first. The last three show as sheets of paper. */
  files: FolderFile[]
  /** Called with the files that were dropped or chosen, and those that accept or maxSize turned away. */
  onAdd?: (files: File[], rejected: File[]) => void
  /** What people are asked to do. It names the file input too. */
  label?: string
  /** A second line, such as the types and the size you take. */
  hint?: React.ReactNode
  /** The types to take, written as for a file input. Dropped files are held to it too. */
  accept?: string
  /** The largest file to take, in bytes. */
  maxSize?: number
  multiple?: boolean
  disabled?: boolean
  /** Holds the folder open, such as while something of your own is dragged over it. */
  open?: boolean
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
const FALL = { type: "spring", stiffness: 260, damping: 26 } as const
/** How close a dragged file comes, in px, before the folder starts to open. */
const NEAR = 160
/** Sheets lie a little askew, each in its own way. */
const ASKEW = [-3, 2.5, -1]

function accepts(file: File, accept: string | undefined, maxSize: number | undefined) {
  if (maxSize !== undefined && file.size > maxSize) return false
  if (!accept) return true
  return accept.split(",").some((entry) => {
    const type = entry.trim().toLowerCase()
    if (type === "*/*") return true
    if (type.startsWith(".")) return file.name.toLowerCase().endsWith(type)
    if (type.endsWith("/*")) return file.type.startsWith(type.slice(0, -1))
    return file.type === type
  })
}

/**
 * A folder to put files in. It opens as a dragged file comes near, and the file drops inside when it
 * is let go. Underneath it is a file input, so a click, a tap and the keyboard work as usual.
 */
export function FileFolder({
  files,
  onAdd,
  label = "Drop files here, or browse",
  hint,
  accept,
  maxSize,
  multiple = true,
  disabled = false,
  open: openProp,
  className,
  ...props
}: FileFolderProps) {
  const reduce = useReducedMotion()
  const folderRef = React.useRef<HTMLSpanElement>(null)
  const hintId = React.useId()
  const [near, setNear] = React.useState(false)
  const [over, setOver] = React.useState(false)
  const [hover, setHover] = React.useState(false)

  // A drag has no reliable end: it can leave the window or be cancelled without a word. While it
  // lasts the browser keeps sending dragover, so the folder closes when that stops.
  React.useEffect(() => {
    if (disabled) return
    let quiet: ReturnType<typeof setTimeout>
    function handleDragOver(event: DragEvent) {
      const box = folderRef.current?.getBoundingClientRect()
      if (!box || !event.dataTransfer?.types.includes("Files")) return
      const dx = Math.max(box.left - event.clientX, 0, event.clientX - box.right)
      const dy = Math.max(box.top - event.clientY, 0, event.clientY - box.bottom)
      setNear(Math.hypot(dx, dy) < NEAR)
      clearTimeout(quiet)
      quiet = setTimeout(() => {
        setNear(false)
        setOver(false)
      }, 500)
    }
    window.addEventListener("dragover", handleDragOver)
    return () => {
      clearTimeout(quiet)
      window.removeEventListener("dragover", handleDragOver)
    }
  }, [disabled])

  function add(list: FileList | null) {
    const all = Array.from(list ?? []).slice(0, multiple ? undefined : 1)
    if (!all.length) return
    onAdd?.(
      all.filter((file) => accepts(file, accept, maxSize)),
      all.filter((file) => !accepts(file, accept, maxSize))
    )
  }

  const wide = !disabled && (openProp ?? over)
  const angle = wide ? -48 : near && !disabled ? -30 : hover && !disabled ? -16 : -6
  const sheets = files.slice(-3)
  const transition = reduce ? { duration: 0 } : SPRING

  return (
    <label
      data-slot="file-folder"
      data-state={wide ? "open" : near ? "near" : "closed"}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onDragOver={(event) => {
        if (disabled || !event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "copy"
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false)
      }}
      onDrop={(event) => {
        if (disabled || !event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        setOver(false)
        setNear(false)
        add(event.dataTransfer.files)
      }}
      className={cn(
        "group flex w-full max-w-72 flex-col items-center gap-5 text-center",
        disabled ? "opacity-50" : "cursor-pointer",
        className
      )}
      {...props}
    >
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={label}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => {
          add(event.target.files)
          // Lets the same file be chosen again.
          event.target.value = ""
        }}
        className="peer sr-only"
      />
      <span
        ref={folderRef}
        aria-hidden
        className="peer-focus-visible:ring-ring/50 relative mt-6 block aspect-[4/3] w-52 rounded-2xl peer-focus-visible:ring-[3px] peer-focus-visible:ring-offset-8 peer-focus-visible:ring-offset-background"
      >
        <span className="absolute top-0 left-0 h-1/4 w-[42%] rounded-t-xl bg-[color-mix(in_oklab,var(--primary)_78%,black)]" />
        <span className="absolute inset-x-0 top-[11%] bottom-0 rounded-2xl rounded-tl-none bg-[color-mix(in_oklab,var(--primary)_78%,black)]" />
        <AnimatePresence initial={false}>
          {sheets.map((file, index) => {
            const place = index + 3 - sheets.length
            const lift = (wide ? -20 : near ? -13 : hover ? -9 : -5) * (3 - place) * 0.55
            return (
              <motion.span
                key={file.id}
                initial={{ y: "-95%", rotate: 8, opacity: 0 }}
                animate={{ y: `${lift}%`, rotate: ASKEW[place], opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={reduce ? { duration: 0 } : { ...FALL, opacity: { duration: 0.12 } }}
                className="bg-card text-card-foreground absolute inset-x-[9%] top-[13%] bottom-[8%] block overflow-hidden rounded-lg border px-3 pt-2 text-left shadow-sm"
              >
                <span className="block truncate text-[11px] leading-4 font-medium">{file.name}</span>
                <span className="bg-muted mt-1.5 block h-1.5 w-4/5 rounded-full" />
                <span className="bg-muted mt-1.5 block h-1.5 w-3/5 rounded-full" />
              </motion.span>
            )
          })}
        </AnimatePresence>
        <motion.span
          initial={false}
          animate={{ rotateX: angle }}
          transition={transition}
          style={{ transformPerspective: 700, originX: 0.5, originY: 1 }}
          className="absolute inset-x-0 top-[30%] bottom-0 flex items-end justify-between rounded-2xl border-t border-white/25 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--primary)_88%,white),var(--primary))] p-4 shadow-[0_-4px_14px_rgb(0_0_0/0.14)]"
        >
          <span className="bg-primary-foreground/25 h-1.5 w-14 rounded-full" />
          <span className="text-primary-foreground text-xs font-medium tabular-nums">{files.length || null}</span>
        </motion.span>
      </span>
      <span className="space-y-1">
        <span aria-hidden className="block text-sm font-medium">{label}</span>
        {hint ? (
          <span id={hintId} className="text-muted-foreground block text-sm">
            {hint}
          </span>
        ) : null}
      </span>
      <span role="status" className="sr-only">
        {files.length ? `${files.length} in the folder. Last added: ${files[files.length - 1]!.name}` : ""}
      </span>
    </label>
  )
}
