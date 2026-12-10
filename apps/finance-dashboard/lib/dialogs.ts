"use client"

import { useSyncExternalStore } from "react"

import type { Account, Transaction } from "@/lib/finance/types"

/*
 * The dialogs any page can open: adding or changing a transaction or an account, and moving money.
 * One is open at a time. The shell draws it, so it stays while the page under it changes.
 */

export type OpenDialog =
  | { kind: "transaction"; transaction?: Transaction; account?: string }
  | { kind: "transfer"; from?: string | undefined; to?: string | undefined; amount?: number | undefined }
  // `next` is what to open once there is an account for it.
  | { kind: "account"; account?: Account; next?: OpenDialog }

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
