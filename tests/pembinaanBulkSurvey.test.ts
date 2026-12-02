import { describe, expect, it } from 'vitest'
import { pembinaanCases } from '../src/views/pembinaan-gadai/shared/data/prototypeData'
import { selectedSurveyCaseIds, surveySelectionMode, surveyUsesHighExposure } from '../src/views/pembinaan-gadai/survey/surveySelection'

describe('pemilihan survey massal', () => {
  it('mempertahankan nasabah berbeda eksposur dan mengabaikan ID duplikat atau tidak valid', () => {
    const ids = selectedSurveyCaseIds(['PG-000001', 'PG-000002', 'PG-000001', 'tidak-ada'], pembinaanCases)
    expect(ids).toEqual(['PG-000001', 'PG-000002'])
    const selected = pembinaanCases.filter(row => ids.includes(row.id))
    expect(surveyUsesHighExposure(true, selected)).toBe(false)
  })

  it('tetap menggunakan tahapan tambahan pada survey individual eksposur tinggi', () => {
    expect(surveyUsesHighExposure(false, [pembinaanCases[0]!])).toBe(false)
    expect(surveyUsesHighExposure(false, [pembinaanCases[1]!])).toBe(true)
    expect(surveyUsesHighExposure(true, [pembinaanCases[1]!])).toBe(false)
  })
})

describe('pilihan alur survey', () => {
  it('memilih survey individual hanya ketika satu nasabah dipilih', () => {
    expect(surveySelectionMode([])).toBe('none')
    expect(surveySelectionMode(['PG-000001'])).toBe('single')
    expect(surveySelectionMode(['PG-000001', 'PG-000001'])).toBe('single')
    expect(surveySelectionMode(['PG-000001', 'PG-000002'])).toBe('bulk')
  })
})
