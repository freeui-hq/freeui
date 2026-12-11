"use client"

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime"

/**
 * Links in a preview lead to pages of the app the item is for, which this site does not have. With
 * no router, next/link draws a plain link, and does not fetch its page ahead.
 */
export function PreviewLinks({ children }: { children: React.ReactNode }) {
  return <AppRouterContext value={null}>{children}</AppRouterContext>
}
