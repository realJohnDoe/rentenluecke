import { defaultPlan } from './defaultPlan'
import { parsePlan } from './schema'
import type { Plan } from './types'

export type LoadedPlan = {
  plan: Plan
  /** The stored string when it can't be read, so that it isn't overwritten. */
  unreadable: string | null
}

/** What to load for a stored value; `null` means nothing is stored yet. */
export function loadPlan(raw: string | null): LoadedPlan {
  if (raw === null) return { plan: defaultPlan, unreadable: null }
  try {
    const result = parsePlan(JSON.parse(raw))
    if (result.ok) return { plan: result.plan, unreadable: null }
  } catch {
    // Invalid JSON is as unreadable as an invalid plan.
  }
  return { plan: defaultPlan, unreadable: raw }
}
