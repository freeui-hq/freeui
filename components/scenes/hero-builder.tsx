"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { Select } from "@/components/site/select"
import { siteConfig } from "@/config/site"
import { sceneFonts } from "@/lib/scenes/fonts"
import { exportFiles, formats, heroDocument, type Format } from "@/lib/scenes/export"
import { getLayout, layouts, wordsOnPhoto, type HeroConfig } from "@/lib/scenes/hero"
import { heroPhotos, looks, openingFor, setExtra, setPhoto, shuffle, tilePhotos, withLook } from "@/lib/scenes/looks"
import { cn } from "@/lib/utils"
import { photoPath, photoSets } from "@/registry/photos"

const devices = [
  { id: "desktop", name: "Desktop", width: 1280, height: 800 },
  { id: "tablet", name: "Tablet", width: 820, height: 1000 },
  { id: "phone", name: "Phone", width: 390, height: 780 },
] as const
type Device = (typeof devices)[number]["id"]

// The hero lives in the URL's hash, so a link opens the same hero and nothing is stored anywhere.
const encode = (config: HeroConfig) => btoa(unescape(encodeURIComponent(JSON.stringify(config))))
function decode(hash: string): HeroConfig | null {
  try {
    const value = JSON.parse(decodeURIComponent(escape(atob(hash)))) as HeroConfig
    if (typeof value.title !== "string" || !value.photo?.src) return null
    // Links from before a field existed take it from the set's opening; a hero on the visitor's own
    // photo has no set to borrow tiles from.
    return { ...openingFor(value.set ?? photoSets[0]!.id), ...(value.set === null ? { extras: [] } : {}), ...value }
  } catch {
    return null
  }
}

export function HeroBuilder() {
  const [config, setConfig] = useState<HeroConfig>(() => openingFor(photoSets[0]!.id))
  const [scheme, setScheme] = useState<"light" | "dark">("light")
  const [device, setDevice] = useState<Device>("desktop")
  const [format, setFormat] = useState<Format>("html")
  const [ready, setReady] = useState(false)

  // Read the starting hero once: a shared link's hash, or ?set= from a set's page.
  useEffect(() => {
    const fromHash = window.location.hash.startsWith("#h=") ? decode(window.location.hash.slice(3)) : null
    const set = new URLSearchParams(window.location.search).get("set")
    if (fromHash) setConfig(fromHash)
    else if (set && photoSets.some((s) => s.id === set)) setConfig(openingFor(set))
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) window.history.replaceState(null, "", `${window.location.pathname}#h=${encode(config)}`)
  }, [config, ready])

  const update = (patch: Partial<HeroConfig>) => setConfig((current) => ({ ...current, ...patch }))
  const set = photoSets.find((s) => s.id === config.set) ?? null

  return (
    <div className="grid min-h-[calc(100dvh-7rem)] lg:grid-cols-[22rem_1fr]">
      <aside className="flex flex-col border-b lg:sticky lg:top-28 lg:h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:border-r lg:border-b-0">
        {/* Until the starting hero is read from the link, input would land on the default and be
            thrown away, so the controls wait for it. */}
        <fieldset disabled={!ready} className="contents">
          <div className="flex items-center gap-2 border-b p-4">
            <h1 className="font-display text-lg font-semibold tracking-tight">Hero Builder</h1>
            <button
              type="button"
              onClick={() => setConfig((current) => shuffle(current))}
              className="ml-auto inline-flex h-8 items-center rounded-full border px-3 text-sm transition-colors hover:bg-muted"
            >
              Surprise me
            </button>
          </div>

          <Section title="Photo">
            <Field label="Start from a set (its photos, words and look)">
              <Select className={input} value={config.set ?? ""} onChange={(e) => e.target.value && setConfig((c) => ({ ...openingFor(e.target.value), motion: c.motion }))}>
                {photoSets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}: {s.mood.toLowerCase()}
                  </option>
                ))}
                {config.set === null ? <option value="">Your own photo</option> : null}
              </Select>
            </Field>
            {set ? (
              <div className="grid grid-cols-2 gap-2">
                {heroPhotos(set).map((photo) => {
                  const active = config.photo.src === photoPath(set.id, photo.id)
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update({ photo: { ...setPhoto(set, photo.id), position: config.photo.position } })}
                      className={cn("overflow-hidden rounded-md ring-offset-2 ring-offset-background", active ? "ring-2 ring-foreground" : "opacity-80 hover:opacity-100")}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image optimiser */}
                      <img src={photoPath(set.id, photo.id)} alt={photo.alt} className="aspect-[21/9] w-full bg-muted object-cover" />
                    </button>
                  )
                })}
              </div>
            ) : null}
            <Field label="Or your own photo's URL">
              <input
                className={input}
                placeholder="https://…"
                value={config.set === null ? config.photo.src : ""}
                onChange={(e) =>
                  e.target.value
                    ? update({ set: null, photo: { src: e.target.value, alt: config.photo.alt, position: config.photo.position }, extras: config.set === null ? config.extras : [] })
                    : setConfig(openingFor(photoSets[0]!.id))
                }
              />
            </Field>
            <Field label="Alt text">
              <input className={input} value={config.photo.alt} onChange={(e) => update({ photo: { ...config.photo, alt: e.target.value } })} />
            </Field>
            <Field label="Keep in frame">
              <Segmented
                value={config.photo.position}
                options={[["left", "Left"], ["center", "Centre"], ["right", "Right"]]}
                onChange={(position) => update({ photo: { ...config.photo, position } })}
              />
            </Field>
          </Section>

          <Section title="Layout">
            <div className="grid grid-cols-3 gap-1.5">
              {layouts.map((layout) => (
                <button
                  key={layout.id}
                  type="button"
                  title={layout.description}
                  aria-pressed={config.layout === layout.id}
                  onClick={() => update({ layout: layout.id })}
                  className={cn(chip, config.layout === layout.id && chipOn)}
                >
                  {layout.name}
                </button>
              ))}
            </div>
            {config.layout === "collage" && set ? (
              <div role="group" aria-label="Small photos (two)" className="flex flex-col gap-1.5 text-sm">
                <span className="text-muted-foreground">Small photos (two)</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {tilePhotos(set).map((photo) => {
                    const src = photoPath(set.id, photo.id)
                    const active = config.extras.some((extra) => extra.src === src)
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        title={photo.alt}
                        aria-pressed={active}
                        onClick={() =>
                          update({
                            extras: active
                              ? config.extras.filter((extra) => extra.src !== src)
                              : [...config.extras, setExtra(set, photo.id)].slice(-2),
                          })
                        }
                        className={cn("overflow-hidden rounded-md ring-offset-2 ring-offset-background", active ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100")}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image optimiser */}
                        <img src={src} alt={photo.alt} className="aspect-square w-full bg-muted object-cover" />
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}
            {config.layout === "collage" && !set ? (
              <Field label="Small photos' URLs">
                {[0, 1].map((i) => (
                  <input
                    key={i}
                    className={cn(input, i > 0 && "mt-1.5")}
                    placeholder="https://…"
                    value={config.extras[i]?.src ?? ""}
                    onChange={(e) =>
                      update({ extras: [0, 1].map((j) => (j === i ? { src: e.target.value, alt: "" } : (config.extras[j] ?? { src: "", alt: "" }))) })
                    }
                  />
                ))}
              </Field>
            ) : null}
            {getLayout(config.layout).sided ? (
              <Field label="Photo on the">
                <Segmented value={config.photoSide} options={[["start", "Left"], ["end", "Right"]]} onChange={(photoSide) => update({ photoSide })} />
              </Field>
            ) : (
              <Field label="Words">
                <Segmented value={config.align} options={[["start", "Left"], ["center", "Centre"], ["end", "Right"]]} onChange={(align) => update({ align })} />
              </Field>
            )}
            {getLayout(config.layout).tall ? <Range label="Height" value={config.height} min={55} max={100} step={1} unit="%" onChange={(height) => update({ height })} /> : null}
          </Section>

          <Section title="Words">
            <Field label="Name in the menu (empty hides the menu)">
              <input className={input} value={config.brand} onChange={(e) => update({ brand: e.target.value })} />
            </Field>
            <Field label="Menu links, comma separated">
              <input
                className={input}
                value={config.links.join(", ")}
                onChange={(e) => update({ links: e.target.value.split(",").map((l) => l.trim()).filter(Boolean) })}
              />
            </Field>
            <Field label="Eyebrow">
              <input className={input} value={config.eyebrow} onChange={(e) => update({ eyebrow: e.target.value })} />
            </Field>
            <Field label="Title">
              <textarea className={cn(input, "h-auto py-2")} rows={2} value={config.title} onChange={(e) => update({ title: e.target.value })} />
            </Field>
            <Field label="Description">
              <textarea className={cn(input, "h-auto py-2")} rows={3} value={config.description} onChange={(e) => update({ description: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Main button">
                <input className={input} value={config.primary} onChange={(e) => update({ primary: e.target.value })} />
              </Field>
              <Field label="Second button">
                <input className={input} value={config.secondary} onChange={(e) => update({ secondary: e.target.value })} />
              </Field>
            </div>
            <Field label="Caption">
              <input className={input} value={config.caption} onChange={(e) => update({ caption: e.target.value })} />
            </Field>
          </Section>

          <Section title="Look">
            <div className="grid grid-cols-3 gap-1.5">
              {looks.map((look) => (
                <button key={look.id} type="button" onClick={() => setConfig((c) => withLook(c, look))} className={chip}>
                  {look.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Headings">
                <FontSelect value={config.headingFont} onChange={(headingFont) => update({ headingFont })} />
              </Field>
              <Field label="Text">
                <FontSelect value={config.bodyFont} onChange={(bodyFont) => update({ bodyFont })} />
              </Field>
            </div>
            <Range label="Title size" value={config.titleSize} min={1} max={5} step={0.5} onChange={(titleSize) => update({ titleSize })} />
            <Range label="Title weight" value={config.titleWeight} min={300} max={800} step={100} onChange={(titleWeight) => update({ titleWeight })} />
            <Range label="Letter spacing" value={config.tracking} min={-0.06} max={0.12} step={0.01} unit="em" onChange={(tracking) => update({ tracking })} />
            <Range label="Line height" value={config.leading} min={0.85} max={1.3} step={0.01} onChange={(leading) => update({ leading })} />
            <Toggle label="Uppercase title" checked={config.uppercase} onChange={(uppercase) => update({ uppercase })} />
          </Section>

          <Section title="Colour">
            <div className="grid grid-cols-2 gap-2">
              <Colour label="Ground" value={config.ground} onChange={(ground) => update({ ground })} />
              <Colour label="Text" value={config.text} onChange={(text) => update({ text })} />
              <Colour label="Button" value={config.accent} onChange={(accent) => update({ accent })} />
              <Colour label="Button text" value={config.accentText} onChange={(accentText) => update({ accentText })} />
            </div>
            {wordsOnPhoto(config) ? (
              <>
                <Field label="Words on the photo">
                  <Segmented value={config.onPhoto} options={[["light", "Light"], ["dark", "Dark"]]} onChange={(onPhoto) => update({ onPhoto })} />
                </Field>
                <Range label="Wash behind the words" value={config.wash} min={0} max={0.9} step={0.05} onChange={(wash) => update({ wash })} />
              </>
            ) : null}
          </Section>

          <Section title="Buttons and motion">
            <Range label="Corners" value={Math.min(config.radius, 2)} min={0} max={2} step={0.125} unit="rem" onChange={(radius) => update({ radius: radius >= 2 ? 99 : radius })} />
            <Field label="Second button">
              <Segmented value={config.secondaryStyle} options={[["outline", "Outline"], ["text", "Link"]]} onChange={(secondaryStyle) => update({ secondaryStyle })} />
            </Field>
            <Toggle label="Entrance motion (off for reduced motion)" checked={config.motion} onChange={(motion) => update({ motion })} />
          </Section>
        </fieldset>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2">
          <Segmented value={device} options={devices.map((d) => [d.id, d.name] as [Device, string])} onChange={setDevice} />
          <Segmented value={scheme} options={[["light", "Day"], ["dark", "Night (dark mode)"]]} onChange={setScheme} />
          <p className="ml-auto hidden text-xs text-muted-foreground xl:block">
            {scheme === "dark" && !config.photo.night ? "This photo has no night version, so dark mode shows the day photo." : "The preview is the exported code, running."}
          </p>
          <CopyLink />
        </div>
        <Preview config={config} scheme={scheme} device={devices.find((d) => d.id === device)!} />
        <Export config={config} format={format} onFormat={setFormat} />
      </div>
    </div>
  )
}

function Preview({ config, scheme, device }: { config: HeroConfig; scheme: "light" | "dark"; device: (typeof devices)[number] }) {
  const frame = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const scale = width ? Math.min(1, width / device.width) : 1
  const doc = useMemo(() => heroDocument(config, scheme), [config, scheme])
  return (
    <div ref={frame} className="bg-muted/40 p-4 sm:p-6">
      <div className="mx-auto max-w-full overflow-hidden rounded-lg border bg-background shadow-sm" style={{ width: device.width * scale, height: device.height * scale }}>
        <iframe
          title="Hero preview"
          srcDoc={doc}
          className="origin-top-left border-0"
          style={{ width: device.width, height: device.height, transform: `scale(${scale})`, colorScheme: scheme }}
        />
      </div>
    </div>
  )
}

function Export({ config, format, onFormat }: { config: HeroConfig; format: Format; onFormat: (format: Format) => void }) {
  const files = useMemo(() => exportFiles(config, format, siteConfig.url), [config, format])
  return (
    <section className="flex flex-col gap-3 border-t p-4 sm:p-6" aria-label="Code">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-2 font-medium">Copy it as</h2>
        <Segmented value={format} options={formats.map((f) => [f.id, f.name] as [Format, string])} onChange={onFormat} />
      </div>
      <p className="text-sm text-muted-foreground">
        {format === "prompt"
          ? "For an AI agent: it builds the same hero with your project's own components and theme, whatever the stack."
          : "Plain markup and CSS, every class under .scene-hero so nothing clashes with your styles. The photos load from freeui.dev until you download them into your project."}
      </p>
      {files.map((file) => (
        <div key={file.name} className="overflow-hidden rounded-lg border">
          <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-1.5 text-sm">
            <span className="font-mono text-xs">{file.name}</span>
            <CopyText value={file.code} className="ml-auto" />
            <button type="button" className={smallButton} onClick={() => download(file.name, file.code)}>
              Download
            </button>
          </div>
          <pre className="max-h-96 overflow-auto p-3 font-mono text-xs leading-5">
            <code>{file.code}</code>
          </pre>
        </div>
      ))}
    </section>
  )
}

function download(name: string, code: string) {
  const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }))
  const link = Object.assign(document.createElement("a"), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}

function useCopied() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])
  return [copied, (text: string) => navigator.clipboard.writeText(text).then(() => setCopied(true))] as const
}

function CopyText({ value, className }: { value: string; className?: string }) {
  const [copied, copy] = useCopied()
  return (
    <button type="button" className={cn(smallButton, className)} onClick={() => copy(value)} aria-live="polite">
      {copied ? "Copied" : "Copy"}
    </button>
  )
}

function CopyLink() {
  const [copied, copy] = useCopied()
  return (
    <button type="button" className={smallButton} onClick={() => copy(window.location.href)} aria-live="polite">
      {copied ? "Link copied" : "Copy link"}
    </button>
  )
}

const input =
  "h-9 w-full rounded-md border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
const chip = "h-8 rounded-md border px-2 text-xs transition-colors hover:bg-muted"
const chipOn = "border-foreground bg-foreground text-background hover:bg-foreground"
const smallButton = "inline-flex h-7 items-center rounded-md border bg-background px-2.5 text-xs transition-colors hover:bg-muted"

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 border-b p-4">
      <legend className="float-left mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</legend>
      {children}
    </fieldset>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (value: T) => void }) {
  return (
    <div role="group" className="inline-flex rounded-md border p-0.5">
      {options.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn("h-7 rounded-[0.3rem] px-2.5 text-xs transition-colors", value === id ? "bg-foreground text-background" : "hover:bg-muted")}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

function Range({ label, value, min, max, step, unit = "", onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (value: number) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="flex justify-between text-muted-foreground">
        {label}
        <span className="text-foreground tabular-nums">
          {unit === "rem" && value >= 2 ? "Pill" : `${Math.round(value * 1000) / 1000}${unit}`}
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-foreground" />
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-foreground" />
      {label}
    </label>
  )
}

function Colour({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-md border p-1.5 text-sm">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="size-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="font-mono text-xs">{value}</span>
      </span>
    </label>
  )
}

function FontSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Select className={input} value={value} onChange={(e) => onChange(e.target.value)}>
      {(["sans", "display", "serif", "mono"] as const).map((kind) => (
        <optgroup key={kind} label={kind === "sans" ? "Sans" : kind === "display" ? "Display" : kind === "serif" ? "Serif" : "Mono"}>
          {sceneFonts
            .filter((font) => font.kind === kind)
            .map((font) => (
              <option key={font.id} value={font.id}>
                {font.name}
              </option>
            ))}
        </optgroup>
      ))}
    </Select>
  )
}
