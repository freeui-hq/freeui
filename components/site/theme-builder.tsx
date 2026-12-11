"use client"

import * as React from "react"
import { Check, TriangleAlert } from "lucide-react"
import { useTheme } from "next-themes"

import {
  buildTheme,
  contrast,
  DEFAULT_THEME,
  oklch,
  PRESETS,
  scopedThemeCss,
  themeCss,
  type Greys,
  type Oklch,
  type ThemeInput,
} from "@/lib/theme"
import { cn } from "@/lib/utils"
import {
  AnimatedAccordion,
  AnimatedAccordionContent,
  AnimatedAccordionItem,
  AnimatedAccordionTrigger,
} from "@/registry/freeui/ui/animated-accordion"
import { AnimatedTabs, AnimatedTabsContent, AnimatedTabsList, AnimatedTabsTrigger } from "@/registry/freeui/ui/animated-tabs"
import { AsyncButton } from "@/registry/freeui/ui/async-button"
import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { OtpField } from "@/registry/freeui/ui/otp-field"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

const PREVIEW = "[data-theme-preview]"
const MAX_CHROMA = 0.3

const GREY_OPTIONS: { value: Greys; label: string }[] = [
  { value: "tinted", label: "Tinted" },
  { value: "neutral", label: "Neutral" },
  { value: "warm", label: "Warm" },
  { value: "cool", label: "Cool" },
]

const RADIUS_OPTIONS = [0, 0.375, 0.5, 0.75, 1].map((rem) => ({ value: String(rem), label: `${rem * 16}px` }))

const subscribeNever = () => () => {}

const range =
  "h-2 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow"

function Field({ label, value, children }: { label: string; value?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{label}</span>
        {value ? <span className="text-muted-foreground tabular-nums">{value}</span> : null}
      </div>
      {children}
    </div>
  )
}

function Ratio({ label, pair }: { label: string; pair: [Oklch, Oklch] }) {
  const ratio = contrast(...pair)
  const passes = ratio >= 4.5
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("flex items-center gap-1.5 font-medium tabular-nums", !passes && "text-destructive")}>
        {ratio.toFixed(1)}:1
        {passes ? <Check className="size-3.5" aria-label="Passes AA" /> : <TriangleAlert className="size-3.5" aria-label="Below AA" />}
      </span>
    </li>
  )
}

/** Real FreeUI items, restyled only by the scoped theme variables. Memoised: dragging a slider changes the CSS, not this. */
const Preview = React.memo(function Preview() {
  const [billing, setBilling] = React.useState("yearly")
  return (
    <div data-theme-preview className="grid grid-cols-1 gap-4 rounded-2xl border bg-background p-4 text-foreground @xl:grid-cols-2 sm:p-6">
      <div className="flex flex-col rounded-xl border bg-card p-5 text-card-foreground shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium">Team</p>
          <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">Most popular</span>
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight">
          {billing === "yearly" ? "$10" : "$12"}
          <span className="text-sm font-normal text-muted-foreground"> per seat a month</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">For teams that ship a launch every week.</p>
        <ul className="mt-4 flex flex-col gap-2 text-sm">
          {["Unlimited launches", "Shared checklists", "Launch pages"].map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <Check className="size-4 text-primary" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <SegmentedControl
            aria-label="Billing period"
            value={billing}
            onValueChange={setBilling}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly", hint: "−20%" },
            ]}
          />
        </div>
        <ShineButton className="mt-5 w-full">Start for free</ShineButton>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-xs">
          <AnimatedTabs defaultValue="today">
            <AnimatedTabsList aria-label="Launch view">
              <AnimatedTabsTrigger value="today">Today</AnimatedTabsTrigger>
              <AnimatedTabsTrigger value="week">This week</AnimatedTabsTrigger>
              <AnimatedTabsTrigger value="later">Later</AnimatedTabsTrigger>
            </AnimatedTabsList>
            <AnimatedTabsContent value="today" className="pt-3 text-sm leading-6 text-muted-foreground">
              Spring release goes live at 9:00. Two tasks left on the checklist.
            </AnimatedTabsContent>
            <AnimatedTabsContent value="week" className="pt-3 text-sm leading-6 text-muted-foreground">
              Three launches, one waiting on legal review.
            </AnimatedTabsContent>
            <AnimatedTabsContent value="later" className="pt-3 text-sm leading-6 text-muted-foreground">
              The pricing change ships after the spring release.
            </AnimatedTabsContent>
          </AnimatedTabs>
        </div>
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground shadow-xs">
          <p className="text-sm font-medium">Enter the code we sent you</p>
          <OtpField defaultValue="2048" className="max-w-full" />
          <div className="flex items-center gap-3">
            <AsyncButton onClick={() => new Promise((resolve) => setTimeout(resolve, 1200))} pendingLabel="Checking…" successLabel="Verified">
              Verify
            </AsyncButton>
            <span className="text-sm text-muted-foreground">Code expires in 10 minutes.</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card px-5 py-2 text-card-foreground shadow-xs @xl:col-span-2">
        <AnimatedAccordion defaultValue={["theme"]}>
          <AnimatedAccordionItem value="theme">
            <AnimatedAccordionTrigger>Will installed items follow this theme?</AnimatedAccordionTrigger>
            <AnimatedAccordionContent>
              Yes. They read only these variables, so new items pick it up too.
            </AnimatedAccordionContent>
          </AnimatedAccordionItem>
          <AnimatedAccordionItem value="dark">
            <AnimatedAccordionTrigger>What about dark mode?</AnimatedAccordionTrigger>
            <AnimatedAccordionContent>The CSS has a .dark block. Switch the preview to check it.</AnimatedAccordionContent>
          </AnimatedAccordionItem>
        </AnimatedAccordion>
      </div>

      <ul className="grid grid-cols-4 gap-3 @xl:col-span-2 @3xl:grid-cols-8" aria-label="Colours">
        {["background", "card", "primary", "secondary", "muted", "accent", "destructive", "border"].map((token) => (
          <li key={token} className="flex flex-col gap-1.5">
            <span className="h-10 rounded-md border" style={{ background: `var(--${token})` }} />
            <span className="truncate text-xs text-muted-foreground">{token}</span>
          </li>
        ))}
      </ul>
    </div>
  )
})

/** Pick a colour, greys and corners; the preview restyles live and the CSS is ready to paste. */
export function ThemeBuilder() {
  const [input, setInput] = React.useState<ThemeInput>(DEFAULT_THEME)
  const theme = React.useMemo(() => buildTheme(input), [input])
  const css = React.useMemo(() => themeCss(theme), [theme])
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const set = (patch: Partial<ThemeInput>) => setInput((current) => ({ ...current, ...patch }))
  const preset = PRESETS.find((p) => p.hue === input.hue && p.chroma === input.chroma)
  const track = Array.from({ length: 13 }, (_, i) => oklch([0.68, Math.min(Math.max(input.chroma, 0.12), 0.2), i * 30])).join(", ")

  return (
    <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[20rem_minmax(0,1fr)]">
      <style>{scopedThemeCss(theme, PREVIEW)}</style>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-x-10 xl:sticky xl:top-24 xl:flex xl:flex-col">
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 flex w-full items-baseline justify-between text-sm">
            <span className="font-medium">Colour</span>
            <span className="text-muted-foreground">{preset?.name ?? "Custom"}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <label key={p.name} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="theme-preset"
                  className="peer sr-only"
                  checked={preset?.name === p.name}
                  onChange={() => set({ hue: p.hue, chroma: p.chroma })}
                />
                <span
                  className="block size-8 rounded-full border border-border ring-offset-2 ring-offset-background peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50"
                  style={{ background: oklch(buildTheme({ ...input, hue: p.hue, chroma: p.chroma }).light.primary) }}
                />
                <span className="sr-only">{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Hue" value={`${Math.round(input.hue)}°`}>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={input.hue}
            onChange={(event) => set({ hue: Number(event.target.value) })}
            aria-label="Hue"
            className={range}
            style={{ background: `linear-gradient(to right, ${track})` }}
          />
        </Field>

        <Field label="Vividness" value={`${Math.round((input.chroma / MAX_CHROMA) * 100)}%`}>
          <input
            type="range"
            min={0}
            max={MAX_CHROMA}
            step={0.005}
            value={input.chroma}
            onChange={(event) => set({ chroma: Number(event.target.value) })}
            aria-label="Vividness"
            className={cn(range, "bg-muted")}
          />
        </Field>

        <Field label="Greys">
          <SegmentedControl
            aria-label="Greys"
            value={input.greys}
            onValueChange={(greys) => set({ greys: greys as Greys })}
            options={GREY_OPTIONS}
            className="w-full"
          />
        </Field>

        <Field label="Corners">
          <SegmentedControl
            aria-label="Corner radius"
            value={String(input.radius)}
            onValueChange={(radius) => set({ radius: Number(radius) })}
            options={RADIUS_OPTIONS}
            className="w-full"
          />
        </Field>

        <Field label="Preview">
          <SegmentedControl
            aria-label="Preview mode"
            value={mounted ? (resolvedTheme ?? "light") : "light"}
            onValueChange={setTheme}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            className="w-full"
          />
        </Field>

        <div className="flex flex-col gap-2.5 text-sm">
          <p className="font-medium">Contrast</p>
          <ul className="flex flex-col gap-1.5">
            <Ratio label="Button text, light" pair={[theme.light.primary, theme.light["primary-foreground"]]} />
            <Ratio label="Button text, dark" pair={[theme.dark.primary, theme.dark["primary-foreground"]]} />
            <Ratio label="Quiet text, light" pair={[theme.light["muted-foreground"], theme.light.background]} />
            <Ratio label="Quiet text, dark" pair={[theme.dark["muted-foreground"], theme.dark.background]} />
          </ul>
          <p className="text-xs text-muted-foreground">WCAG AA asks for 4.5:1 for body text.</p>
        </div>

        <button
          type="button"
          onClick={() => setInput(DEFAULT_THEME)}
          className="self-start justify-self-start text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Reset to FreeUI blue
        </button>
      </div>

      <div className="@container flex min-w-0 flex-col gap-10">
        <Preview />

        <section aria-labelledby="theme-css" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="theme-css" className="font-display text-2xl font-semibold tracking-tight">
              Your theme
            </h2>
            <CopyButton value={css} label="Copy CSS" copiedLabel="CSS copied" className="border" />
          </div>
          <p className="max-w-2xl leading-7 text-muted-foreground">
            Paste it over the <code className="text-foreground">:root</code> and <code className="text-foreground">.dark</code>{" "}
            blocks in your <code className="text-foreground">globals.css</code>. Tailwind CSS and shadcn/ui read these
            variables, and so does every FreeUI item, including the ones you install later.
          </p>
          <pre className="max-h-96 overflow-auto rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
            <code>{css}</code>
          </pre>
          <p className="max-w-2xl leading-7 text-muted-foreground">
            In the Dashboards blocks, gains and money coming in take your primary colour. To give them a colour of their
            own, define <code className="text-foreground">--positive</code> too, such as{" "}
            <code className="text-foreground">oklch(0.53 0.11 163)</code> in{" "}
            <code className="text-foreground">:root</code> and{" "}
            <code className="text-foreground">oklch(0.76 0.13 163)</code> in{" "}
            <code className="text-foreground">.dark</code>. Those greens pass 4.5:1 on the cards of any theme made here.
          </p>
        </section>
      </div>
    </div>
  )
}
