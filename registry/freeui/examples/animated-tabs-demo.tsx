import {
  AnimatedTabs,
  AnimatedTabsContent,
  AnimatedTabsList,
  AnimatedTabsTrigger,
} from "@/registry/freeui/ui/animated-tabs"

const TABS = [
  { value: "overview", label: "Overview", body: "Three launches this month, two on schedule, one waiting on legal review." },
  { value: "activity", label: "Activity", body: "Ines approved the launch copy. Rui moved QA to Thursday." },
  { value: "settings", label: "Settings", body: "Launch pages are public once published. Reminders go out at 9:00." },
]

export default function AnimatedTabsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-10">
      <AnimatedTabs defaultValue="overview">
        <AnimatedTabsList aria-label="Launch details">
          {TABS.map((tab) => (
            <AnimatedTabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </AnimatedTabsTrigger>
          ))}
        </AnimatedTabsList>
        {TABS.map((tab) => (
          <AnimatedTabsContent key={tab.value} value={tab.value} className="text-sm leading-6 text-muted-foreground">
            {tab.body}
          </AnimatedTabsContent>
        ))}
      </AnimatedTabs>

      <AnimatedTabs defaultValue="activity" variant="underline">
        <AnimatedTabsList aria-label="Launch details, underlined">
          {TABS.map((tab) => (
            <AnimatedTabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </AnimatedTabsTrigger>
          ))}
        </AnimatedTabsList>
        {TABS.map((tab) => (
          <AnimatedTabsContent key={tab.value} value={tab.value} className="text-sm leading-6 text-muted-foreground">
            {tab.body}
          </AnimatedTabsContent>
        ))}
      </AnimatedTabs>
    </div>
  )
}
