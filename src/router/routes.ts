import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'admin-login', component: () => import('../views/AdminLoginView.vue'), alias: ['/login', '/dashboard/login'] },
  { path: '/beranda', name: 'home', component: () => import('../views/HomeView.vue'), alias: ['/entry', '/homescreen'] },
  { path: '/pembinaan-gadai', name: 'pembinaan-gadai', component: () => import('../views/pembinaan-gadai/daftar/PembinaanGadaiListPage.vue') },
]
