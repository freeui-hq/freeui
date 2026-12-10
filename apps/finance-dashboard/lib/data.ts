import { cache } from "react"

import { sample } from "@/lib/finance/sample"
import type { State } from "@/lib/finance/types"

/**
 * Everything the app knows when someone opens it. Only this says where that comes from: replace it
 * with a request to your API, for whoever is signed in. README.md has the steps.
 *
 * cache() makes it one request, however many parts of a page ask.
 */
export const loadState = cache(async (): Promise<State> => sample)
