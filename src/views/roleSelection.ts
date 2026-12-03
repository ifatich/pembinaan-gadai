export const roleSelectionOptions = [
  { label: 'Pemimpin Cabang', role: 'Pinca', email: 'pinca@pegadaian.co.id' },
  { label: 'Penaksir', role: 'Penaksir', email: 'penaksir@pegadaian.co.id' },
  { label: 'Pengelola Agunan', role: 'Pengelola Agunan', email: 'agunan@pegadaian.co.id' },
] as const

export function selectedRoleEmail(role: string) {
  return roleSelectionOptions.find(option => option.role.toLowerCase() === role.toLowerCase())?.email
}
