import { describe, expect, it } from 'vitest'
import { delegationDate, delegationForDisplay, readDelegation, delegationSenderFromUser, formatDelegationSender } from '../src/views/pembinaan-gadai/delegasi/delegationStorage'

describe('data penerimaan delegasi', () => {
  it('membaca delegasi yang disimpan dan menangani data kosong atau rusak', () => {
    const storage = { getItem: (key: string) => key.endsWith('001') ? JSON.stringify({ officer: 'Agung', date: '2026-08-20', note: '' }) : '{' }
    expect(readDelegation(storage, 'PG-001')?.officer).toBe('Agung')
    expect(readDelegation(storage, 'PG-002')).toBeNull()
    expect(delegationDate('2026-08-20')).toBe('20 Agu 2026')
  })

  it('menampilkan data contoh di browser baru dan mengutamakan delegasi yang disimpan', () => {
    const emptyStorage = { getItem: () => null }
    expect(delegationForDisplay(emptyStorage, 'PG-000001')?.date).toBe('2026-07-08')
    expect(delegationForDisplay(emptyStorage, 'PG-000013')).not.toBeNull()
    expect(delegationForDisplay(emptyStorage, 'PG-000200')).toBeNull()
    const stored = { getItem: () => JSON.stringify({ officer: 'Petugas lain', date: '2026-09-01', note: 'Catatan baru', sender: 'Atasan' }) }
    expect(delegationForDisplay(stored, 'PG-000001')).toEqual({ officer: 'Petugas lain', date: '2026-09-01', note: 'Catatan baru', sender: 'Atasan' })
  })

  it('memformat identitas pemberi disposisi dan menggunakan data contoh untuk data lama', () => {
    expect(delegationSenderFromUser({ nik: 'P12345', nip: 'P888', namaLengkap: 'Aisyah Dhelistya' })).toBe('P12345 - Aisyah Dhelistya')
    expect(delegationSenderFromUser({ nip: 'P89201', namaLengkap: 'Thoriq Sadad' })).toBe('P89201 - Thoriq Sadad')
    expect(formatDelegationSender('P12345 - Aisyah Dhelistya')).toBe('P12345 - Aisyah Dhelistya')
    expect(formatDelegationSender('NIK tidak tersedia - Atasan')).toBe('P12345 - Aisyah Dhelistya')
    expect(formatDelegationSender('Atasan')).toBe('P12345 - Aisyah Dhelistya')
    expect(formatDelegationSender()).toBe('P12345 - Aisyah Dhelistya')
    expect(delegationSenderFromUser(null)).toBe('P12345 - Aisyah Dhelistya')
    expect(formatDelegationSender('', 'PG-000002')).toBe('P93671 - Nafisah Nur Zakiyah')
    expect(formatDelegationSender('', 'PG-000002')).toBe(formatDelegationSender('', 'PG-000002'))
    expect(delegationForDisplay({ getItem: () => null }, 'PG-000002')?.sender).toBe('P93671 - Nafisah Nur Zakiyah')
  })

})
