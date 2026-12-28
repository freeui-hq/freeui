import { ImageCompare } from "@/registry/freeui/ui/image-compare"

export default function ImageCompareDemo() {
  return (
    <ImageCompare
      before={<LaunchCard look="wireframe" />}
      after={<LaunchCard look="finished" />}
      className="aspect-video w-full max-w-2xl border shadow-sm"
    />
  )
}

/* ─── The picture on each side: one launch card, drawn twice ───────────────── */

const GRID = "color-mix(in oklch, var(--muted-foreground) 14%, transparent)"

const LOOKS = {
  wireframe: {
    label: "Wireframe of the Kite launch card",
    stage: "bg-muted",
    stageStyle: {
      backgroundImage: `linear-gradient(to right, ${GRID} 1px, transparent 1px), linear-gradient(to bottom, ${GRID} 1px, transparent 1px)`,
      backgroundSize: "24px 24px",
    },
    card: "border-dashed border-muted-foreground/40",
    logo: "fill-muted-foreground/30",
    // Text keeps its size but turns into grey bars.
    text: "rounded-sm bg-muted-foreground/20 text-transparent",
    subtle: "rounded-sm bg-muted-foreground/15 text-transparent",
    badge: "border-dashed border-muted-foreground/40 text-transparent",
    track: "bg-muted-foreground/15",
    fill: "bg-muted-foreground/30",
    avatar: "bg-muted-foreground/25 text-transparent",
    button: "border-dashed border-muted-foreground/40 text-transparent",
  },
  finished: {
    label: "The finished Kite launch card",
    stage: "bg-background",
    stageStyle: {
      backgroundImage:
        "radial-gradient(80% 110% at 0% 0%, oklch(from var(--primary) l c calc(h + 60) / 0.45), transparent 60%), radial-gradient(70% 100% at 100% 100%, oklch(from var(--primary) l c calc(h - 50) / 0.4), transparent 60%), radial-gradient(50% 60% at 75% 15%, oklch(from var(--primary) l c h / 0.3), transparent 70%)",
    },
    card: "shadow-xl shadow-black/10",
    logo: "fill-primary",
    text: "",
    subtle: "text-muted-foreground",
    badge: "border-transparent bg-accent text-accent-foreground",
    track: "bg-muted",
    fill: "bg-primary",
    avatar: "text-primary-foreground",
    button: "border-transparent bg-primary text-primary-foreground",
  },
}

const TEAM = ["AM", "JT", "RS"]

function LaunchCard({ look }: { look: keyof typeof LOOKS }) {
  const s = LOOKS[look]
  return (
    <div
      role="img"
      aria-label={s.label}
      className={`@container flex size-full items-center justify-center ${s.stage}`}
      style={s.stageStyle}
    >
      <div
        className={`w-72 shrink-0 scale-50 rounded-2xl border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 p-5 text-card-foreground @md:scale-75 @xl:scale-100 ${s.card}`}
      >
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className={`size-5 ${s.logo}`}>
            <path d="M12 2 21 11 12 22 3 11 12 2Z" />
          </svg>
          <span className={`text-sm font-semibold ${s.text}`}>Kite</span>
          <span className={`ml-auto rounded-full border px-2 py-0.5 text-xs font-medium ${s.badge}`}>
            Ships in 12 days
          </span>
        </div>
        <p className="mt-5 text-lg font-semibold tracking-tight">
          <span className={s.text}>Spring release</span>
        </p>
        <p className="mt-1 text-sm">
          <span className={s.subtle}>Launch page, changelog and email</span>
        </p>
        <div className={`mt-5 h-2 overflow-hidden rounded-full ${s.track}`}>
          <div className={`h-full w-[83%] rounded-full ${s.fill}`} />
        </div>
        <p className="mt-2 flex justify-between text-xs">
          <span className={s.subtle}>34 of 41 tasks</span>
          <span className={s.subtle}>83%</span>
        </p>
        <div className="mt-5 flex items-center">
          <div className="flex -space-x-1">
            {TEAM.map((initials, index) => (
              <span
                key={initials}
                className={`grid size-7 place-items-center rounded-full text-[0.625rem] font-semibold ring-2 ring-card ${s.avatar}`}
                style={
                  look === "finished"
                    ? { background: `oklch(from var(--primary) calc(l + ${index * 0.08}) c calc(h + ${index * 70}))` }
                    : undefined
                }
              >
                {initials}
              </span>
            ))}
          </div>
          <span className={`ml-auto rounded-full border px-3.5 py-1.5 text-xs font-medium ${s.button}`}>
            Open launch
          </span>
        </div>
      </div>
    </div>
  )
}
