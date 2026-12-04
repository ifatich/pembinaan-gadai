import type { PembinaanCase } from './prototypeData'

const exampleNotes: Record<string, string> = {
  'Potensi Minta Tambah': 'Nasabah ingin mengajukan top up',
  'Potensi Perpanjangan': 'Nasabah ingin mengajukan perpanjangan',
  'Potensi Cicil Gadai': 'Nasabah ingin mengajukan cicilan',
  'Potensi Cicil Sebagian': 'Nasabah ingin tebus sebagian',
  'Potensi Pelunasan Tebus Gadai': 'Nasabah ingin melunasi pinjaman (tebus gadai)',
  'Gadai Ulang Restrukturisasi': 'Nasabah ingin membahas restrukturisasi kredit',
  'Lelang': 'Nasabah akan menindaklanjuti kredit yang jatuh tempo',
}

export function exampleHistoryNote(row: PembinaanCase): string {
  return exampleNotes[row.recommendation] || '-'
}

export function latestHistoryNote(storage: Pick<Storage, 'getItem'>, row: PembinaanCase): string {
  try {
    const survey = JSON.parse(storage.getItem(`pembinaan-survey:${row.id}`) || 'null')
    const inspection = JSON.parse(storage.getItem(`pembinaan-pemeriksaan:${row.id}`) || 'null')
    const records = [
      { note: survey?.outcome || survey?.notes, savedAt: survey?.savedAt },
      { note: inspection?.notes, savedAt: inspection?.savedAt },
    ].filter(record => typeof record.note === 'string' && record.note.trim())
    records.sort((a, b) => (Date.parse(b.savedAt || '') || 0) - (Date.parse(a.savedAt || '') || 0))
    return records[0]?.note || exampleHistoryNote(row)
  } catch { return exampleHistoryNote(row) }
}
