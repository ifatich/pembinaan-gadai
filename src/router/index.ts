import { createRouter, createWebHistory } from 'vue-router'
import { getPrototypeRoleFromSession, isAdminAuthenticated } from '@/services/authService'
import { routes } from './routes'
import { authRedirect } from './authGuard'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !getPrototypeRoleFromSession()) {
    return { name: 'admin-login', query: { redirect: to.fullPath, roleSelection: 'true' } }
  }
  return authRedirect(to, isAdminAuthenticated())
})

export default router
