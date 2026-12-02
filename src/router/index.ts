import { createRouter, createWebHistory } from 'vue-router'
import { isAdminAuthenticated } from '@/services/authService'
import { routes } from './routes'
import { authRedirect } from './authGuard'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => authRedirect(to, isAdminAuthenticated()))

export default router
