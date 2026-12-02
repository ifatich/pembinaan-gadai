import { createRouter, createWebHistory } from 'vue-router'
import { getPrototypeRoleFromSession, isAdminAuthenticated } from '@/services/authService'
import { routes } from './routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to, _from, next) => {
  const isAuthenticated = isAdminAuthenticated()
  const hasSelectedRole = getPrototypeRoleFromSession() !== null

  const applicationView = ['pengajuan', 'beneficial-owner'].includes(String(to.params.view ?? ''))
  if ((to.meta.requiresAuth || applicationView) && (!isAuthenticated || !hasSelectedRole)) {
    next({
      path: '/login',
      query: { redirect: to.fullPath },
    })
    return
  }

  next()
})

export default router
