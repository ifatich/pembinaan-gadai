import { loansFor, type PembinaanCase } from '../shared/data/prototypeData'

export type CollateralItem = { caseId: string; number: string; name: string; quantity: string; location: string; vault: string; inspected: boolean }
export type InspectionRecord = { items: CollateralItem[]; conformity: string; notes: string; savedAt: string; officer: string }

// The same example collateral names are used on the customer detail page.
export const collateralNames = ['Cincin Emas 16 Karat 2.5 gram', 'Logam Mulia Antam 5 gram', 'Kamera Mirrorless Sony Alpha A7 III', 'Smartphone iPhone 15 Pro Max 256GB']
export function collateralForCases(cases: readonly PembinaanCase[]): CollateralItem[] {
  return cases.flatMap(customer => loansFor(customer).map((loan, index) => ({ caseId: customer.id, number: loan.number, name: collateralNames[index % collateralNames.length]!, quantity: '1', location: '-', vault: '-', inspected: false })))
}
export function saveInspections(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>, cases: readonly PembinaanCase[], items: readonly CollateralItem[], conformity: string, notes: string, officer: string) {
  if (!cases.length || !items.length || items.some(item => !item.inspected) || !conformity || notes.trim().length < 10 || notes.trim().length > 200) throw new Error('Pemeriksaan belum lengkap')
  const keys = cases.map(customer => `pembinaan-pemeriksaan:${customer.id}`)
  const previous = keys.map(key => storage.getItem(key))
  try {
    cases.forEach((customer, index) => {
      const record: InspectionRecord = { items: items.filter(item => item.caseId === customer.id), conformity, notes: notes.trim(), savedAt: new Date().toISOString(), officer }
      if (!record.items.length) throw new Error('Barang jaminan tidak ditemukan')
      storage.setItem(keys[index]!, JSON.stringify(record))
    })
  } catch (error) {
    keys.forEach((key, index) => previous[index] === null ? storage.removeItem(key) : storage.setItem(key, previous[index]!))
    throw error
  }
}
