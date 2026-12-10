"use client"

import { useSyncExternalStore } from "react"

import type { Account, Recurring, Transaction } from "@/lib/finance/types"

/*
 * The dialogs any page can open: adding or changing a transaction, an account or a bill, and moving
 * money. One is open at a time. The shell draws it, so it stays while the page under it changes.
 */

export type OpenDialog =
  | { kind: "transaction"; transaction?: Transaction; account?: string }
  | { kind: "transfer"; from?: string | undefined; to?: string | undefined; amount?: number | undefined }
  // An account to change, or the kind to add. `next` is what to open once it is there.
  | { kind: "account"; account?: Account | Account["kind"]; next?: OpenDialog }
  // A bill, or anything else that comes every month: one to change, or the kind to add.
  | { kind: "bill"; bill: Recurring | Recurring["kind"] }

let current: OpenDialog | null = null
const listeners = new Set<() => void>()

function set(next: OpenDialog | null) {
  current = next
  for (const listener of listeners) listener()
}

export const openDialog = (dialog: OpenDialog) => set(dialog)
export const closeDialog = () => set(null)

export const useOpenDialog = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    () => current,
    () => null
  )
