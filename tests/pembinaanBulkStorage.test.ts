import { describe, expect, it, vi } from 'vitest'
import { saveCaseRecords } from '../src/views/pembinaan-gadai/shared/storage/prototypeStorage'

describe('penyimpanan aksi pembinaan massal', () => {
  it('menyimpan data yang sama untuk setiap nasabah terpilih tanpa duplikasi', () => {
    const storage = { setItem: vi.fn() }
    const data = { activities: ['Telepon'], notes: 'Catatan pembinaan' }
    saveCaseRecords(storage, 'survey', ['PG-000001', 'PG-000002', 'PG-000001'], data)
    expect(storage.setItem).toHaveBeenCalledTimes(2)
    expect(storage.setItem).toHaveBeenCalledWith('pembinaan-survey:PG-000001', JSON.stringify(data))
    expect(storage.setItem).toHaveBeenCalledWith('pembinaan-survey:PG-000002', JSON.stringify(data))
  })

  it('menolak penyimpanan tanpa nasabah', () => {
    const storage = { setItem: vi.fn() }
    expect(() => saveCaseRecords(storage, 'delegasi', [], { officer: 'Petugas' })).toThrow('Tidak ada nasabah yang dipilih')
    expect(storage.setItem).not.toHaveBeenCalled()
  })
})
