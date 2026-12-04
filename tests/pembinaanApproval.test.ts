import { describe, expect, it } from 'vitest'
import { clearApprovalDecisions, readApprovalDecisions, saveApprovalDecisions } from '../src/views/pembinaan-gadai/persetujuan/approvalStorage'

function storage() {
  const values = new Map<string, string>()
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) } }
}

describe('keputusan persetujuan prototype', () => {
  it('menyimpan setiap keputusan dan mengembalikan survey baru ke daftar menunggu', () => {
    const data = storage()
    saveApprovalDecisions(data, ['PG-000001', 'PG-000002'], 'setuju')
    saveApprovalDecisions(data, ['PG-000003'], 'tolak')
    clearApprovalDecisions(data, ['PG-000002'])
    expect(readApprovalDecisions(data)).toEqual({ 'PG-000001': 'setuju', 'PG-000003': 'tolak' })
  })
  it('menolak aksi tanpa pilihan', () => {
    expect(() => saveApprovalDecisions(storage(), [], 'setuju')).toThrow('Tidak ada nasabah yang dipilih')
  })
})
