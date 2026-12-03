import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'role-selection', component: () => import('../views/RoleSelectionView.vue') },
  { path: '/login', name: 'admin-login', component: () => import('../views/AdminLoginView.vue'), alias: ['/dashboard/login'] },
  { path: '/beranda', name: 'home', component: () => import('../views/HomeView.vue'), alias: ['/entry', '/homescreen'] },
  { path: '/pembinaan-gadai', name: 'pembinaan-gadai', component: () => import('../views/pembinaan-gadai/daftar/PembinaanGadaiListPage.vue') },
  { path: '/pembinaan-gadai/detail/:caseId?', name: 'pembinaan-gadai-detail', component: () => import('../views/pembinaan-gadai/detail/PembinaanGadaiDetailPage.vue') },
  { path: '/pembinaan-gadai/survey/:caseId?', name: 'pembinaan-gadai-survey', component: () => import('../views/pembinaan-gadai/survey/PembinaanGadaiSurveyPage.vue') },
]
