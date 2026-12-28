"use client"

import { Toaster, toast } from "@/registry/freeui/ui/toast-stack"

const button =
  "inline-flex h-9 items-center rounded-full border bg-background px-4 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function ToastStackDemo() {
  return (
    <div className="flex max-w-md flex-wrap items-center justify-center gap-3">
      <button type="button" className={button} onClick={() => toast("Checklist copied")}>
        Copy checklist
      </button>
      <button
        type="button"
        className={button}
        onClick={() =>
          toast("Launch page published", {
            type: "success",
            description: "Anyone with the link can follow the launch now.",
          })
        }
      >
        Publish page
      </button>
      <button
        type="button"
        className={button}
        onClick={() =>
          toast("Launch email not sent", {
            type: "error",
            description: "The customer list is still importing. Try again in a minute.",
          })
        }
      >
        Send email
      </button>
      <button
        type="button"
        className={button}
        onClick={() =>
          toast("Design review archived", {
            action: { label: "Undo", onClick: () => toast("Design review restored") },
          })
        }
      >
        Archive task
      </button>
      <Toaster />
    </div>
  )
}
