"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { FileFolder, type FolderFile } from "@/registry/freeui/ui/file-folder"

const LOOSE = ["Lease.pdf", "Floor plan.png", "Keys.txt"]

export default function FileFolderDemo() {
  const reduce = useReducedMotion()
  const folder = React.useRef<HTMLLabelElement>(null)
  const count = React.useRef(0)
  const dragged = React.useRef(false)
  const [files, setFiles] = React.useState<FolderFile[]>([])
  const [loose, setLoose] = React.useState(LOOSE)
  const [open, setOpen] = React.useState(false)

  function put(names: string[]) {
    setFiles((before) => [...before, ...names.map((name) => ({ id: `${(count.current += 1)}`, name }))])
    setLoose((before) => before.filter((name) => !names.includes(name)))
  }

  function isOver(element: Element) {
    const file = element.getBoundingClientRect()
    const box = folder.current!.getBoundingClientRect()
    const x = file.left + file.width / 2
    const y = file.top + file.height / 2
    return x > box.left && x < box.right && y > box.top - 24 && y < box.bottom
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <FileFolder
        ref={folder}
        files={files}
        open={open || undefined}
        hint="Nothing is uploaded from this page"
        onAdd={(added) => put(added.map((file) => file.name))}
      />
      <div className="flex min-h-9 flex-wrap items-center justify-center gap-2 pointer-coarse:min-h-11">
        {loose.map((name) => (
          <motion.button
            key={name}
            type="button"
            drag
            dragSnapToOrigin
            dragMomentum={false}
            dragTransition={reduce ? { bounceStiffness: 10000, bounceDamping: 1000 } : { bounceStiffness: 400, bounceDamping: 32 }}
            whileDrag={{ scale: reduce ? 1 : 1.06, zIndex: 10 }}
            onDragStart={() => (dragged.current = true)}
            onDrag={(event) => setOpen(isOver(event.target as Element))}
            onDragEnd={(event) => {
              setOpen(false)
              if (isOver(event.target as Element)) put([name])
              // The click that ends a drag comes right after it.
              setTimeout(() => (dragged.current = false))
            }}
            onClick={() => {
              if (!dragged.current) put([name])
            }}
            aria-label={`Put ${name} in the folder`}
            className="bg-card focus-visible:ring-ring/50 relative h-9 cursor-grab touch-none rounded-lg border px-3 text-sm font-medium shadow-sm outline-none focus-visible:ring-[3px] active:cursor-grabbing pointer-coarse:h-11"
          >
            {name}
          </motion.button>
        ))}
        {loose.length === 0 ? (
          <button
            type="button"
            onClick={() => {
              setFiles([])
              setLoose(LOOSE)
            }}
            className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] pointer-coarse:h-11"
          >
            Empty the folder
          </button>
        ) : null}
      </div>
    </div>
  )
}
