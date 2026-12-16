import { ScenesNav } from "@/components/scenes/scenes-nav"

/** Scenes stands on its own beside the library: its own menu, no docs sidebar. */
export default function ScenesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <ScenesNav />
      {children}
    </div>
  )
}
