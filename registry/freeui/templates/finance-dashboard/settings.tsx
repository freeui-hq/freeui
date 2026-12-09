import { SettingsForm } from "@/registry/freeui/templates/finance-dashboard/settings-form"

export const metadata = { title: "Settings · Halcyon" }

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your profile, how Halcyon shows money, and how it reaches you.</p>
      </header>
      <SettingsForm />
    </div>
  )
}
