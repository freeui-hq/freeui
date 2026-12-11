import { PageHeader } from "@/components/app/page-header"

/** Holds a page's place for the moment before what it is about is known. */
export function PagePlaceholder({ back }: { back: { label: string; href: string } }) {
  const line = (className: string) => <span className={`block rounded-md bg-muted ${className}`} />
  return (
    <div aria-busy className="flex flex-col gap-6">
      <PageHeader title={line("h-8 w-44")} description={line("h-5 w-72")} back={back} />
      <div className="h-136 rounded-2xl border bg-card shadow-xs" />
    </div>
  )
}
