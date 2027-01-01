import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'
import { downloadText } from '../download'
import { parsePlan } from './schema'
import type { ParseResult } from './schema'
import type { Plan } from './types'

export function serialisePlan(plan: Plan): string {
  return stringifyYaml(plan)
}

/** Never throws — a YAML syntax error becomes `ok: false` instead. */
export function deserialisePlan(text: string): ParseResult {
  try {
    return parsePlan(parseYaml(text))
  } catch {
    return { ok: false, issues: [{ path: '', code: 'wrong_type' }] }
  }
}

export function downloadPlan(plan: Plan): void {
  const date = new Date().toISOString().slice(0, 10)
  downloadText(serialisePlan(plan), 'application/yaml', `rentenplan-${date}.yaml`)
}

/** Reads and parses a plan file chosen via a file input. DOM access confined to this function. */
export async function readPlanFile(file: File): Promise<ParseResult> {
  return deserialisePlan(await file.text())
}
