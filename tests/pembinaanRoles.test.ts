import { describe, it, expect } from 'vitest'
import { getPrototypeRoleForEmail } from '../src/services/authService'
import { roleConfiguration } from '../src/views/pembinaan-gadai/shared/composables/usePembinaanRole'

describe('role akun demo pembinaan gadai', () => {
  it.each([
    ['wilayah', 0, true, false], ['area', 1, true, false],
    ['pinca', 2, true, false], ['outlet', 3, true, false],
    ['agunan', 2, true, false], ['spi', -1, false, true], ['rka', -1, false, true],
  ])('memetakan %s ke cakupan dan aksi yang sesuai', (email, level, bulk, pusat) => {
    const role = getPrototypeRoleForEmail(`${email}@pegadaian.co.id`)
    expect(role).not.toBeNull()
    const config = roleConfiguration(role!)
    expect(config.roleLevel).toBe(level)
    expect(config.canBulk).toBe(bulk)
    expect(config.isPusat).toBe(pusat)
  })

  it.each([
    ['Pinca', true, false],
    ['Penaksir', true, true],
    ['Pengelola Agunan', false, true],
  ])('menerapkan aksi delegasi untuk %s', (role, send, receiveSurvey) => {
    const config = roleConfiguration(role)
    expect(config.canSendDelegation).toBe(send)
    expect(config.canSurveyDelegation).toBe(receiveSurvey)
    expect(config.canBulk).toBe(true)
  })

  it.each([
    ['Wilayah', ['register', 'approve', 'history']],
    ['Area', ['register', 'approve', 'delegate', 'history']],
    ['Pinca', ['register', 'approve', 'delegate', 'history']],
    ['Outlet', ['register', 'delegate', 'history']],
    ['Penaksir', ['register', 'delegate', 'history']],
    ['Pengelola Agunan', ['register', 'delegate', 'history']],
    ['SPI', ['register']],
    ['RKA', ['register']],
  ])('menampilkan menu beranda untuk %s sesuai role', (role, expected) => {
    expect(roleConfiguration(role).homeMenu).toEqual(expected)
  })
})
