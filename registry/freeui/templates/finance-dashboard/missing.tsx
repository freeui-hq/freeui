import { notFound } from "next/navigation"

export const metadata = { title: "Page not found · Halcyon", robots: { index: false } }

/** Any other address under /dashboard shows the dashboard's not-found page, inside the shell. */
export default function MissingPage() {
  notFound()
}
