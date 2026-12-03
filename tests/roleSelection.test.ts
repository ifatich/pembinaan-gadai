import { describe, expect, it } from 'vitest'
import { getPrototypeRoleForEmail } from '../src/services/authService'
import { roleSelectionOptions, selectedRoleEmail } from '../src/views/roleSelection'

describe('pemilihan role sebelum login', () => {
  it('menghubungkan setiap pilihan dengan akun demo yang sesuai', () => {
    expect(roleSelectionOptions).toHaveLength(3)
    for (const option of roleSelectionOptions) {
      expect(selectedRoleEmail(option.role)).toBe(option.email)
      expect(getPrototypeRoleForEmail(option.email)).toBe(option.role)
    }
    expect(selectedRoleEmail('PENGELOLA AGUNAN')).toBe('agunan@pegadaian.co.id')
    expect(selectedRoleEmail('tidak dikenal')).toBeUndefined()
  })
})
