export type ApprovalDecision = 'setuju' | 'tolak'
export const approvalStorageKey = 'pembinaan-approval-decisions'

export function readApprovalDecisions(storage: Pick<Storage, 'getItem'>): Record<string, ApprovalDecision> {
  try {
    const value: unknown = JSON.parse(storage.getItem(approvalStorageKey) || '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    return Object.fromEntries(Object.entries(value).filter(([, decision]) => decision === 'setuju' || decision === 'tolak')) as Record<string, ApprovalDecision>
  } catch { return {} }
}

export function saveApprovalDecisions(storage: Pick<Storage, 'getItem' | 'setItem'>, ids: readonly string[], decision: ApprovalDecision) {
  if (!ids.length) throw new Error('Tidak ada nasabah yang dipilih')
  const next = readApprovalDecisions(storage)
  for (const id of new Set(ids)) next[id] = decision
  storage.setItem(approvalStorageKey, JSON.stringify(next))
  return next
}

export function clearApprovalDecisions(storage: Pick<Storage, 'getItem' | 'setItem'>, ids: readonly string[]) {
  const next = readApprovalDecisions(storage)
  for (const id of ids) delete next[id]
  storage.setItem(approvalStorageKey, JSON.stringify(next))
}
