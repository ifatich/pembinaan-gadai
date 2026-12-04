import { describe, expect, it } from 'vitest'
import { delegationDate, delegationForDisplay, readDelegation } from '../src/views/pembinaan-gadai/delegasi/delegationStorage'

describe('data penerimaan delegasi', () => {
  it('membaca delegasi yang disimpan dan menangani data kosong atau rusak', () => {
    const storage = { getItem: (key: string) => key.endsWith('001') ? JSON.stringify({ officer: 'Agung', date: '2026-08-20', note: '' }) : '{' }
    expect(readDelegation(storage, 'PG-001')?.officer).toBe('Agung')
    expect(readDelegation(storage, 'PG-002')).toBeNull()
    expect(delegationDate('2026-08-20')).toBe('20 Agu 2026')
  })

  it('menampilkan data contoh di browser baru dan mengutamakan delegasi yang disimpan', () => {
    const emptyStorage = { getItem: () => null }
    expect(delegationForDisplay(emptyStorage, 'PG-000001')?.date).toBe('2026-08-20')
    expect(delegationForDisplay(emptyStorage, 'PG-000013')).not.toBeNull()
    expect(delegationForDisplay(emptyStorage, 'PG-000200')).toBeNull()
    const stored = { getItem: () => JSON.stringify({ officer: 'Petugas lain', date: '2026-09-01', note: 'Catatan baru', sender: 'Atasan' }) }
    expect(delegationForDisplay(stored, 'PG-000001')).toEqual({ officer: 'Petugas lain', date: '2026-09-01', note: 'Catatan baru', sender: 'Atasan' })
  })

})
