import { stringify as stringifyYaml } from 'yaml'
import { describe, expect, it } from 'vitest'
import { deserialisePlan, serialisePlan } from './io'
import { defaultPlan, newPlan } from './defaultPlan'

describe('serialisePlan / deserialisePlan', () => {
  it('round-trips through YAML', () => {
    const text = serialisePlan(defaultPlan)
    const result = deserialisePlan(text)
    expect(result.ok).toBe(true)
    expect(result.ok && result.plan).toEqual(defaultPlan)
  })

  it('parses a plan that has an unknown extra key', () => {
    const withExtra = { ...defaultPlan, someFutureField: 'ignored' }
    const result = deserialisePlan(stringifyYaml(withExtra))
    expect(result.ok).toBe(true)
    expect(result.ok && result.plan).toEqual(defaultPlan)
  })

  it('reports a missing required field with its path', () => {
    const { currentAge: _currentAge, ...withoutCurrentAge } = defaultPlan
    const result = deserialisePlan(stringifyYaml(withoutCurrentAge))
    expect(result.ok).toBe(false)
    expect(!result.ok && result.issues).toEqual([{ path: 'currentAge', code: 'missing' }])
  })

  it('reports malformed YAML as ok: false instead of throwing', () => {
    expect(() => deserialisePlan('key: value\n  bad indent: [')).not.toThrow()
    const result = deserialisePlan('key: value\n  bad indent: [')
    expect(result.ok).toBe(false)
  })

  it('serialises neither scenario nor valueMode, which are view options only', () => {
    expect(serialisePlan(defaultPlan)).not.toMatch(/scenario|valueMode/i)
  })

  it('rejects a pension and an asset that share an id, reporting the repeat', () => {
    const [firstAsset, ...otherAssets] = defaultPlan.assets
    const clash = {
      ...defaultPlan,
      assets: [{ ...firstAsset, id: 'gesetzliche-rente' }, ...otherAssets],
    }
    const result = deserialisePlan(stringifyYaml(clash))
    expect(result.ok).toBe(false)
    expect(!result.ok && result.issues).toEqual([{ path: 'assets.0.id', code: 'duplicate' }])
  })

  it('fills in colorIndex for a plan exported before that field existed, preserving colours', () => {
    const legacy = {
      ...defaultPlan,
      pensions: defaultPlan.pensions.map(({ colorIndex: _colorIndex, ...rest }) => rest),
      assets: defaultPlan.assets.map(({ colorIndex: _colorIndex, ...rest }) => rest),
    }
    const result = deserialisePlan(stringifyYaml(legacy))
    expect(result.ok).toBe(true)
    expect(result.ok && result.plan).toEqual(defaultPlan)
  })

  it('keeps the asOf date through export and import, unchanged on re-export', () => {
    const plan = { ...defaultPlan, asOf: '2026-03-31' }
    const text = serialisePlan(plan)
    const result = deserialisePlan(text)
    expect(result.ok && result.plan).toEqual(plan)
    expect(result.ok && serialisePlan(result.plan)).toBe(text)
  })

  it('leaves asOf unknown for a plan without it', () => {
    const result = deserialisePlan(serialisePlan(defaultPlan))
    expect(result.ok && result.plan.asOf).toBeUndefined()
  })

  it('rejects an asOf that is not a calendar date', () => {
    const result = deserialisePlan(stringifyYaml({ ...defaultPlan, asOf: '2026-02-30' }))
    expect(!result.ok && result.issues).toEqual([{ path: 'asOf', code: 'wrong_type' }])
  })

  it('dates a new plan with the local day', () => {
    const now = new Date()
    const [year, month, day] = (newPlan().asOf ?? '').split('-').map(Number)
    expect([year, month, day]).toEqual([now.getFullYear(), now.getMonth() + 1, now.getDate()])
  })
})
