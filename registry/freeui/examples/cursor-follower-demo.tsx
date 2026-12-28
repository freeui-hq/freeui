import { CursorFollower } from "@/registry/freeui/ui/cursor-follower"

const boards = [
  { title: "Launch day", tasks: "24 tasks", src: "/images/covers/kite-sky.webp" },
  { title: "Pricing", tasks: "9 tasks", src: "/images/covers/paper-mountains.webp" },
  { title: "Beta invites", tasks: "16 tasks", src: "/images/covers/sailcloth.webp" },
]

export default function CursorFollowerDemo() {
  return (
    <CursorFollower className="bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 text-card-foreground w-full max-w-md rounded-2xl border p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium">Recent boards</p>
        <a
          href="#all-boards"
          data-cursor=""
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 rounded-sm text-xs outline-none focus-visible:ring-[3px]"
        >
          See all
        </a>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {boards.map((board) => (
          <li key={board.title}>
            <a
              href={`#${board.title.toLowerCase().replace(/\s+/g, "-")}`}
              data-cursor="Open"
              className="group focus-visible:ring-ring/50 flex flex-col gap-2 rounded-lg outline-none focus-visible:ring-[3px]"
            >
              <span className="bg-muted relative block aspect-[4/5] overflow-hidden rounded-lg">
                <span
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url("${board.src}")` }}
                />
              </span>
              <span className="flex flex-col px-0.5">
                <span className="truncate text-xs font-medium">{board.title}</span>
                <span className="text-muted-foreground text-xs">{board.tasks}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </CursorFollower>
  )
}
