import { UnderlineLink } from "@/registry/freeui/ui/underline-link"

export default function UnderlineLinkDemo() {
  return (
    <div className="flex max-w-md flex-col gap-6">
      <p className="text-muted-foreground">
        Kite plans each release from a template. Start from the{" "}
        <UnderlineLink href="#templates" className="font-medium text-foreground">
          product launch checklist we use for our own releases every month
        </UnderlineLink>
        , or read <UnderlineLink href="#guide" className="text-foreground">the planning guide</UnderlineLink> first.
      </p>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {["Changelog", "Pricing", "Docs", "Contact"].map((label) => (
          <UnderlineLink key={label} href={`#${label.toLowerCase()}`} rest={false}>
            {label}
          </UnderlineLink>
        ))}
      </nav>
    </div>
  )
}
