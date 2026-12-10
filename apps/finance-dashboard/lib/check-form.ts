/** What is wrong with each field of a form, by the field's name. */
export type FormErrors = Record<string, string | undefined>

/** What is wrong with what was typed into a field, if anything is. */
type Rule = (value: string) => string | undefined

/**
 * Checks what was typed into a form. When something is wrong it focuses the first field it is wrong
 * in, and returns what to say under each.
 */
export function checkForm(form: HTMLFormElement, rules: Record<string, Rule>): FormErrors | null {
  const typed = new FormData(form)
  const errors = Object.fromEntries(
    Object.entries(rules).map(([name, rule]) => [name, rule(String(typed.get(name) ?? ""))])
  )
  const first = Object.keys(errors).find((name) => errors[name])
  if (!first) return null
  form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
  return errors
}

export const isFilledIn =
  (message: string): Rule =>
  (value) =>
    value.trim() ? undefined : message

export const isEmail: Rule = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : "Enter an email address, such as amara@example.com."

export const isNewPassword: Rule = (value) => (value.length >= 8 ? undefined : "Use at least 8 characters.")
