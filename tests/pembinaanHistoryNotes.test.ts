import { describe, expect, it } from 'vitest'
import { latestHistoryNote } from '../src/views/pembinaan-gadai/shared/data/historyNotes'
import { pembinaanCases } from '../src/views/pembinaan-gadai/shared/data/prototypeData'
const row = pembinaanCases[0]!
const storage = (records: Record<string, unknown>) => ({ getItem: (key: string) => key in records ? JSON.stringify(records[key]) : null })
describe('catatan terakhir pembinaan', () => {
  it('uses the saved coaching outcome rather than the free-text important note', () => {
    const data = { [`pembinaan-survey:${row.id}`]: { outcome: 'Nasabah ingin mengajukan cicilan', notes: 'Catatan tambahan', savedAt: '2026-08-01T00:00:00Z' } }
    expect(latestHistoryNote(storage(data), row)).toBe('Nasabah ingin mengajukan cicilan')
  })
  it('uses a newer collateral inspection note and a relevant example when no record exists', () => {
    const data = { [`pembinaan-survey:${row.id}`]: { outcome: 'Nasabah ingin mengajukan cicilan', savedAt: '2026-08-01T00:00:00Z' }, [`pembinaan-pemeriksaan:${row.id}`]: { notes: 'Barang jaminan lengkap', savedAt: '2026-08-02T00:00:00Z' } }
    expect(latestHistoryNote(storage(data), row)).toBe('Barang jaminan lengkap')
    expect(latestHistoryNote(storage({}), row)).toBe('Nasabah ingin mengajukan top up')
  })
})
