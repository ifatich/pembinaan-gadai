import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'role-selection', component: () => import('../views/RoleSelectionView.vue') },
  { path: '/login', name: 'admin-login', component: () => import('../views/AdminLoginView.vue'), alias: ['/dashboard/login'] },
  { path: '/beranda', name: 'home', component: () => import('../views/HomeView.vue'), alias: ['/entry', '/homescreen'] },
  { path: '/riwayat-pembinaan-gadai', name: 'riwayat-pembinaan-gadai', component: () => import('../views/pembinaan-gadai/daftar/PembinaanGadaiListPage.vue') },
  { path: '/riwayat-pembinaan-gadai/detail/:caseId', name: 'riwayat-pembinaan-gadai-detail', component: () => import('../views/pembinaan-gadai/detail/PembinaanGadaiDetailPage.vue') },
  { path: '/delegasi-pembinaan-gadai', name: 'delegasi-pembinaan-gadai', component: () => import('../views/pembinaan-gadai/daftar/PembinaanGadaiListPage.vue') },
  { path: '/persetujuan-pembinaan-gadai', name: 'persetujuan-pembinaan-gadai', component: () => import('../views/pembinaan-gadai/daftar/PembinaanGadaiListPage.vue') },
  { path: '/persetujuan-pembinaan-gadai/detail/:caseId', name: 'persetujuan-pembinaan-gadai-detail', component: () => import('../views/pembinaan-gadai/detail/PembinaanGadaiDetailPage.vue') },
  { path: '/pembinaan-gadai', name: 'pembinaan-gadai', component: () => import('../views/pembinaan-gadai/daftar/PembinaanGadaiListPage.vue') },
  { path: '/pembinaan-gadai/detail/:caseId?', name: 'pembinaan-gadai-detail', component: () => import('../views/pembinaan-gadai/detail/PembinaanGadaiDetailPage.vue') },
  { path: '/pembinaan-gadai/survey/:caseId?', name: 'pembinaan-gadai-survey', component: () => import('../views/pembinaan-gadai/survey/PembinaanGadaiSurveyEntry.vue') },
  {
    path: '/pembinaan-gadai/:view(pengajuan|beneficial-owner)',
    redirect: to => ({ name: 'pengajuan-gadai', params: { view: to.params.view }, query: to.query }),
  },
  { path: '/pengajuan-gadai/:view?/:caseId?', name: 'pengajuan-gadai', component: () => import('../views/pembinaan-gadai/pengajuan/PembinaanGadaiView.vue'), meta: { requiresAuth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]
