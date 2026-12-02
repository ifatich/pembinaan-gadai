import { isHighExposure } from './highExposureSurvey'
import type { PembinaanCase } from '../shared/data/prototypeData'

/** Bulk memakai formulir bersama; detail eksposur tinggi berlaku untuk survey individual. */
export function surveyUsesHighExposure(isBulk: boolean, cases: readonly PembinaanCase[]): boolean {
  return !isBulk && cases.length === 1 && isHighExposure(cases[0]!.totalExposure)
}

export function selectedSurveyCaseIds(ids: unknown, cases: readonly PembinaanCase[]): string[] {
  const available = new Set(cases.map(row => row.id))
  return [...new Set((Array.isArray(ids) ? ids : [ids]).filter((id): id is string => typeof id === 'string' && available.has(id)))]
}

export function surveySelectionMode(ids: readonly string[]): 'none' | 'single' | 'bulk' {
  const count = new Set(ids).size
  return count === 0 ? 'none' : count === 1 ? 'single' : 'bulk'
}
