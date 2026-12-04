import { describe, expect, it } from 'vitest'
import { collateralForCases, saveInspections } from '../src/views/pembinaan-gadai/survey/collateralInspection'
import { pembinaanCases } from '../src/views/pembinaan-gadai/shared/data/prototypeData'

function memoryStorage() {
  const data = new Map<string, string>()
  return { data, getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value) }, removeItem: (key: string) => { data.delete(key) } }
}
describe('pemeriksaan barang jaminan', () => {
  it('stores each inspected loan only with its customer and preserves ordinary surveys', () => {
    const cases = pembinaanCases.slice(0, 2)
    const items = collateralForCases(cases).map((item, index) => ({ ...item, inspected: true, location: `Lokasi ${index}`, vault: `Kluis ${index}` }))
    const storage = memoryStorage()
    storage.setItem(`pembinaan-survey:${cases[0]!.id}`, 'existing survey')
    saveInspections(storage, cases, items, 'Sesuai', 'Barang lengkap dan baik', 'Pengelola Agunan')
    for (const customer of cases) {
      const record = JSON.parse(storage.getItem(`pembinaan-pemeriksaan:${customer.id}`)!)
      expect(record.items).toEqual(items.filter(item => item.caseId === customer.id))
      expect(record.notes).toBe('Barang lengkap dan baik')
    }
    expect(storage.getItem(`pembinaan-survey:${cases[0]!.id}`)).toBe('existing survey')
  })
  it('does not save incomplete inspections', () => {
    const cases = pembinaanCases.slice(0, 1)
    const storage = memoryStorage()
    expect(() => saveInspections(storage, cases, collateralForCases(cases), 'Sesuai', 'Barang lengkap dan baik', 'Pengelola Agunan')).toThrow()
    expect(storage.data.size).toBe(0)
  })
})
