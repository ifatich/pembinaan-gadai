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

export function delegationDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value || '-'
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  return `${Number(match[3])} ${months[Number(match[2]) - 1] || match[2]} ${match[1]}`
}
