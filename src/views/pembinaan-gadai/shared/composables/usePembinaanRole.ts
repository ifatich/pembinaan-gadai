import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPrototypeRoleFromSession } from '@/services/authService'

export function roleConfiguration(value: string) {
  const role = value.trim().toLowerCase()
  const isPusat = ['spi', 'rka', 'pusat'].includes(role)
  const isPengelolaAgunan = ['pengelola agunan', 'agunan', 'operasional'].includes(role)
  const roleLevel = isPusat ? -1 : role.includes('wilayah') ? 0 : role.includes('area') ? 1 : role.includes('outlet') || role === 'penaksir' || role === 'kasir' ? 3 : 2
  const homeMenu = isPusat ? ['register'] : isPengelolaAgunan ? ['register', 'delegate', 'history'] : roleLevel === 0 ? ['register', 'approve', 'history'] : roleLevel === 3 ? ['register', 'delegate', 'history'] : ['register', 'approve', 'delegate', 'history']
  const isBranchLeader = ['pinca', 'cabang', 'pemimpin cabang'].includes(role)
  const canSendDelegation = !isPusat && !isPengelolaAgunan
  const canSurveyDelegation = !isBranchLeader
  const names: Record<string, string> = { wilayah: 'Pemimpin Wilayah', area: 'Pemimpin Area', pinca: 'Pemimpin Cabang', cabang: 'Pemimpin Cabang', outlet: 'Pengelola Outlet', 'pengelola agunan': 'Pengelola Agunan', agunan: 'Pengelola Agunan', operasional: 'Pengelola Agunan', spi: 'SPI', rka: 'RKA', pusat: 'Pusat' }
  return { isPusat, isPengelolaAgunan, isBranchLeader, roleLevel, homeMenu, canBulk: !isPusat, canSendDelegation, canSurveyDelegation, profileRole: names[role] || value }
}

export function usePembinaanRole() {
  const route = useRoute()
  const userRole = computed(() => String(route.query.role || getPrototypeRoleFromSession() || 'Pinca'))
  const config = computed(() => roleConfiguration(userRole.value))
  const isPusat = computed(() => config.value.isPusat)
  const isPengelolaAgunan = computed(() => config.value.isPengelolaAgunan)
  const isBranchLeader = computed(() => config.value.isBranchLeader)
  const canBulk = computed(() => config.value.canBulk)
  const canSendDelegation = computed(() => config.value.canSendDelegation)
  const canSurveyDelegation = computed(() => config.value.canSurveyDelegation)
  const roleLevel = computed(() => config.value.roleLevel)
  const profileRole = computed(() => config.value.profileRole)
  const homeMenu = computed(() => config.value.homeMenu)
  const withRole = (path: string) => `${path}${typeof route.query.role === 'string' ? `?role=${encodeURIComponent(route.query.role)}` : ''}`
  return { userRole, roleLevel, profileRole, withRole, isPusat, isPengelolaAgunan, isBranchLeader, canBulk, canSendDelegation, canSurveyDelegation, homeMenu }
}
