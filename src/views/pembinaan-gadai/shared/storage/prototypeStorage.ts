type CaseRecordType = 'survey' | 'delegasi'

/** Save a prototype action for every selected case in the current browser. */
export function saveCaseRecords(storage: Pick<Storage, 'setItem'>, type: CaseRecordType, caseIds: readonly string[], data: unknown): void {
  if (!caseIds.length) throw new Error('Tidak ada nasabah yang dipilih')
  const value = JSON.stringify(data)
  for (const id of new Set(caseIds)) {
    storage.setItem(`pembinaan-${type}:${id}`, value)
  }
}
