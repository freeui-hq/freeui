"use client"

import * as React from "react"

import { AnimatedInput } from "@/components/ui/animated-input"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast-stack"
import { checkForm, isEmail, isFilledIn, type FormErrors } from "@/lib/check-form"
import type { Profile } from "@/lib/finance/types"
import { initials } from "@/lib/format"
import { updateProfile, useStore } from "@/lib/store"

/** Who you are: the name and the photo are in the menu, and in the assistant. */
export function ProfileSection() {
  const profile = useStore("profile")
  // What has been typed and not saved.
  const [draft, setDraft] = React.useState<Partial<Profile>>({})
  const [errors, setErrors] = React.useState<FormErrors>({})
  const { name, email } = { ...profile, ...draft }

  function change(next: Partial<Profile>, message: string) {
    updateProfile(next)
    // Without a photo before, there is none again.
    const undo = () => updateProfile({ image: undefined, ...profile })
    toast(message, { type: "success", action: { label: "Undo", onClick: undo } })
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const wrong = checkForm(event.currentTarget, { name: isFilledIn("Enter your name."), email: isEmail })
    setErrors(wrong ?? {})
    if (wrong) return
    change({ name: name.trim(), email: email.trim() }, "Profile saved")
    setDraft({})
  }

  const type = (field: "name" | "email") => (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraft({ ...draft, [field]: event.target.value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  return (
    <>
      <div className="mb-1 flex items-center gap-4">
        <span
          aria-hidden
          className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-xl font-semibold text-accent-foreground"
        >
          {initials(name)}
          {profile.image ? (
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${profile.image}")` }}
            />
          ) : null}
        </span>
        <div className="flex flex-wrap gap-2">
          <PhotoButton onChoose={(image) => change({ image }, "Photo changed")} />
          {profile.image ? (
            <Button
              variant="ghost"
              size="lg"
              className="text-muted-foreground"
              onClick={() => change({ image: undefined }, "Photo removed")}
            >
              Use initials
            </Button>
          ) : null}
        </div>
      </div>
      <form noValidate onSubmit={save} className="flex flex-col gap-4">
        <AnimatedInput
          label="Name"
          name="name"
          autoComplete="name"
          value={name}
          error={errors.name}
          onChange={type("name")}
        />
        <AnimatedInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          error={errors.email}
          onChange={type("email")}
        />
        <Button type="submit" size="lg" className="self-end">
          Save profile
        </Button>
      </form>
    </>
  )
}

function PhotoButton({ onChoose }: { onChoose: (image: string) => void }) {
  const input = React.useRef<HTMLInputElement>(null)

  async function choose(file: File | undefined) {
    if (!file) return
    try {
      onChoose(await thumbnail(file))
    } catch {
      toast("That file is not a picture", { type: "error", description: "Choose a JPEG, a PNG or a WebP." })
    }
  }

  return (
    <>
      <Button variant="outline" size="lg" onClick={() => input.current?.click()}>
        Change photo
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          void choose(event.target.files?.[0])
          // Choosing the same file again should read it again.
          event.target.value = ""
        }}
      />
    </>
  )
}

/** The middle of a picture, small enough to be kept in the browser. */
async function thumbnail(file: File) {
  const picture = await createImageBitmap(file)
  const side = Math.min(picture.width, picture.height)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 192
  canvas
    .getContext("2d")
    ?.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, 192, 192)
  return canvas.toDataURL("image/jpeg", 0.85)
}
