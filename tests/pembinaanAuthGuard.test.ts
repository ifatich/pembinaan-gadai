import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { authRedirect } from '../src/router/authGuard'

const component = { template: '<div />' }
function makeRouter(authenticated: boolean) {
  const router = createRouter({ history: createMemoryHistory(), routes: [
    { path: '/', name: 'role-selection', component },
    { path: '/login', name: 'admin-login', component },
    { path: '/beranda', name: 'home', component },
    { path: '/pembinaan-gadai/survey/:caseId?', name: 'survey', component },
  ] })
  router.beforeEach(to => authRedirect(to, authenticated))
  return router
}

describe('login prototype', () => {
  it('mengarahkan pengunjung baru ke login dan mempertahankan tujuan beserta query', async () => {
    const router = makeRouter(false)
    await router.push('/pembinaan-gadai/survey/PG-000001?role=Area')
    expect(router.currentRoute.value.name).toBe('admin-login')
    expect(router.currentRoute.value.query.redirect).toBe('/pembinaan-gadai/survey/PG-000001?role=Area')
  })
  it('mengizinkan akses login tanpa sesi dan halaman tujuan dengan sesi', async () => {
    const visitor = makeRouter(false)
    await visitor.push('/')
    expect(visitor.currentRoute.value.name).toBe('role-selection')
    await visitor.push('/login?role=Pinca')
    expect(visitor.currentRoute.value.name).toBe('admin-login')
    expect(visitor.currentRoute.value.query.role).toBe('Pinca')
    const signedIn = makeRouter(true)
    await signedIn.push('/beranda')
    expect(signedIn.currentRoute.value.name).toBe('home')
  })
})
