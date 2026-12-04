import { describe, expect, it } from 'vitest'
import { delegationDate, readDelegation } from '../src/views/pembinaan-gadai/delegasi/delegationStorage'

describe('data penerimaan delegasi', () => {
  it('membaca delegasi yang disimpan dan menangani data kosong atau rusak', () => {
    const storage = { getItem: (key: string) => key.endsWith('001') ? JSON.stringify({ officer: 'Agung', date: '2026-08-20', note: '' }) : '{' }
    expect(readDelegation(storage, 'PG-001')?.officer).toBe('Agung')
    expect(readDelegation(storage, 'PG-002')).toBeNull()
    expect(delegationDate('2026-08-20')).toBe('20 Agu 2026')
  })

})
