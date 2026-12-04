export type DelegationRecord = { officer: string; date: string; note: string; sender?: string }

export function readDelegation(storage: Pick<Storage, 'getItem'>, caseId: string): DelegationRecord | null {
  try {
    const value: unknown = JSON.parse(storage.getItem(`pembinaan-delegasi:${caseId}`) || 'null')
    if (!value || typeof value !== 'object') return null
    const record = value as Partial<DelegationRecord>
    if (typeof record.officer !== 'string' || !record.officer || typeof record.date !== 'string') return null
    return { officer: record.officer, date: record.date, note: record.note || '', sender: record.sender }
  } catch { return null }
}

// Data contoh tersedia tanpa menulis ke localStorage. Delegasi yang dibuat pengguna
// selalu diprioritaskan untuk nasabah yang sama.
const sampleDelegationIds = [
  'PG-000001', 'PG-000002', 'PG-000003', 'PG-000004', 'PG-000005',
  'PG-000006', 'PG-000007', 'PG-000008', 'PG-000009', 'PG-000010',
  'PG-000013', 'PG-000014',
]
const sampleDelegations: Record<string, DelegationRecord> = Object.fromEntries(
  sampleDelegationIds.map((id, index) => [id, {
    officer: 'POJ12532 - Agung Sedayu - CP Pasar Senen',
    date: index % 2 === 0 ? '2026-08-20' : '2026-08-21',
    note: '',
    sender: 'Petugas Pembinaan',
  }]),
)

export function delegationForDisplay(storage: Pick<Storage, 'getItem'>, caseId: string): DelegationRecord | null {
  return readDelegation(storage, caseId) ?? sampleDelegations[caseId] ?? null
}

export function delegationDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value || '-'
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  return `${Number(match[3])} ${months[Number(match[2]) - 1] || match[2]} ${match[1]}`
}
