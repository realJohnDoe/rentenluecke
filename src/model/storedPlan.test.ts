import { describe, expect, it } from 'vitest'
import { defaultPlan, newPlan } from './defaultPlan'
import { loadPlan } from './storedPlan'

describe('loadPlan', () => {
  it('takes an absent value as a first visit', () => {
    expect(loadPlan(null)).toEqual({ plan: newPlan(), unreadable: null })
  })

  it('loads a valid stored plan', () => {
    const stored = { ...defaultPlan, currentAge: 41 }
    expect(loadPlan(JSON.stringify(stored))).toEqual({ plan: stored, unreadable: null })
  })

  it('reports invalid JSON with the raw string', () => {
    const raw = JSON.stringify(defaultPlan).slice(0, 80)
    expect(loadPlan(raw)).toEqual({ plan: newPlan(), unreadable: raw })
  })

  it('reports an unsupported version with the raw string', () => {
    const raw = JSON.stringify({ ...defaultPlan, version: 2 })
    expect(loadPlan(raw)).toEqual({ plan: newPlan(), unreadable: raw })
  })
})
