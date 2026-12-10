import { BASE_PATH } from "@/lib/config"

/** A page's address, for a plain anchor. Next.js adds the base path to its own links by itself. */
export const anchor = (path: string) => BASE_PATH + path

/** The page a plain anchor leads to, for the router. */
export const route = (href: string) => (href.startsWith(`${BASE_PATH}/`) ? href.slice(BASE_PATH.length) : href)
