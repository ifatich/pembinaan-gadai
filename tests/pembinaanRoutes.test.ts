import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from '../src/router/routes'

const router = createRouter({ history: createMemoryHistory(), routes })

describe('rute prototype pembinaan', () => {
  it('memisahkan daftar, detail, survey dan halaman pengajuan', () => {
    expect(router.resolve('/pembinaan-gadai').name).toBe('pembinaan-gadai')
    expect(router.resolve('/pembinaan-gadai/detail/PG-000008').name).toBe('pembinaan-gadai-detail')
    expect(router.resolve('/pembinaan-gadai/survey/PG-000008').name).toBe('pembinaan-gadai-survey')
    expect(router.resolve('/persetujuan-pembinaan-gadai').name).toBe('persetujuan-pembinaan-gadai')
    expect(router.resolve('/persetujuan-pembinaan-gadai/detail/PG-000008').name).toBe('persetujuan-pembinaan-gadai-detail')
    expect(router.resolve('/delegasi-pembinaan-gadai').name).toBe('delegasi-pembinaan-gadai')
    expect(router.resolve('/pengajuan-gadai').name).toBe('pengajuan-gadai')
    expect(router.resolve('/pengajuan-gadai').meta.requiresAuth).toBe(true)
  })

  it('mempertahankan seluruh ID pada survey massal', () => {
    const route = router.resolve({ name: 'pembinaan-gadai-survey', query: { bulk: '1', caseId: ['PG-000001', 'PG-000002'] } })
    expect(route.path).toBe('/pembinaan-gadai/survey')
    expect(router.resolve(route.fullPath).query.caseId).toEqual(['PG-000001', 'PG-000002'])
  })

  it('menampilkan pemilihan role di root dan tetap mengenali tautan lama', () => {
    expect(router.resolve('/').name).toBe('role-selection')
    expect(router.resolve('/').matched[0]?.redirect).toBeUndefined()
    expect(router.resolve('/login').name).toBe('admin-login')
    const legacy = router.resolve('/pembinaan-gadai/beneficial-owner?role=Pinca')
    const redirect = legacy.matched[0]?.redirect
    expect(typeof redirect).toBe('function')
    if (typeof redirect !== 'function') throw new Error('Redirect tidak tersedia')
    expect(redirect(legacy)).toEqual({ name: 'pengajuan-gadai', params: { view: 'beneficial-owner' }, query: { role: 'Pinca' } })
  })
})
