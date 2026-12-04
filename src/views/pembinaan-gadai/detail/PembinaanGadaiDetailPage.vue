<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GAlert, GButton, GTablePagination, GTooltip } from '@/components'
import SprintModuleShell from '@/components/shared/admin-layout/SprintModuleShell.vue'
import ModuleSectionCard from '@/components/shared/card/ModuleSectionCard.vue'
import { creditTypeFor, formatRupiah, loansFor, pembinaanCases, potentialFor } from '../shared/data/prototypeData'
import { usePembinaanRole } from '../shared/composables/usePembinaanRole'
import { exampleHistoryNote } from '../shared/data/historyNotes'
import HistoryDetailDialog from './HistoryDetailDialog.vue'
import ApprovalDecisionDialogs from '../persetujuan/ApprovalDecisionDialogs.vue'
import { readApprovalDecisions, type ApprovalDecision } from '../persetujuan/approvalStorage'
import RowsPerPage from '../shared/components/RowsPerPage.vue'
import CoachingStatus from '../shared/components/CoachingStatus.vue'
import { isHighExposure } from '../survey/highExposureSurvey'
import { collateralNames, type InspectionRecord } from '../survey/collateralInspection'
import '../shared/styles/table-scroll.css'

const route = useRoute()
const router = useRouter()
const isHistory = computed(() => route.name === 'riwayat-pembinaan-gadai-detail')
const isApproval = computed(() => route.name === 'persetujuan-pembinaan-gadai-detail')
const isDelegation = computed(() => route.query.source === 'delegasi')
const listPath = computed(() => isHistory.value ? '/riwayat-pembinaan-gadai' : isApproval.value ? '/persetujuan-pembinaan-gadai' : isDelegation.value ? '/delegasi-pembinaan-gadai' : '/pembinaan-gadai')
const caseId = computed(() => String(route.params.caseId || 'PG-000001'))
const customer = computed(() => pembinaanCases.find((row) => row.id === caseId.value) ?? pembinaanCases[0]!)
const { profileRole, withRole } = usePembinaanRole()
const currentPage = ref(1)
const rowsPerPage = ref(10)
const isStatusOpen = ref(true)
const isCustomerOpen = ref(true)
const isPortfolioOpen = ref(true)
const isHistoryOpen = ref(true)
const historyDialogOpen = ref(false)
const approvalConfirm = ref(false)
const approvalAction = ref<ApprovalDecision>('setuju')
const approvalDecisions = ref(readApprovalDecisions(localStorage))
const canDecide = computed(() => pembinaanCases.some(row => row.id === caseId.value) && !approvalDecisions.value[caseId.value])
function openApproval(action: ApprovalDecision) {
  if (!canDecide.value) return
  approvalAction.value = action
  approvalConfirm.value = true
}
function approvalSaved() { approvalDecisions.value = readApprovalDecisions(localStorage) }
function approvalFinished() { void router.push(withRole('/persetujuan-pembinaan-gadai')) }
const selectedHistory = ref({ officer: '', date: '', saved: false, inspection: false, savedInspection: false })
const savedInspection = computed<InspectionRecord | null>(() => {
  try { return JSON.parse(localStorage.getItem(`pembinaan-pemeriksaan:${caseId.value}`) || 'null') } catch { return null }
})
const savedSurvey = computed(() => {
  try { return JSON.parse(localStorage.getItem(`pembinaan-survey:${caseId.value}`) || 'null') } catch { return null }
})

const customerFields = computed(() => [
  ['Nomor Induk Kependudukan (NIK)', '1234 5678 9012 3456'],
  ['CIF', customer.value.cif],
  ['Nama Nasabah', customer.value.name],
  ['Jenis Kelamin', 'Perempuan'],
  ['Nomor Handphone', customer.value.phone],
  ['Alamat', 'Jl. Salemba No. 10 RT. 005 RW. 001 Cikini, Menteng, Jakarta Pusat, DKI Jakarta'],
  ['Total Eksposur Gadai', `Rp${customer.value.totalExposure.toLocaleString('id-ID')}`],
  ['Jumlah Kredit Aktif', String(customer.value.loanCount)],
])
const customerColumns = computed(() => [
  customerFields.value.filter((_, index) => index % 2 === 0),
  customerFields.value.filter((_, index) => index % 2 === 1),
])

const customerLoans = computed(() => loansFor(customer.value))
const portfolioCards = computed(() => [
  ['Kredit yang Akan Jatuh Tempo', 'Jatuh Tempo dalam 14 Hari'],
  ['Kredit yang Sudah Jatuh Tempo', 'Sudah Jatuh Tempo dan Belum Cut Off'],
  ['Kredit yang Akan Lelang', 'Sudah Cut Off'],
].map(([title, type]) => {
  const loans = customerLoans.value.filter(loan => loan.creditType === type)
  return { title, amount: `${loans.length} Kredit`, value: formatRupiah(loans.reduce((total, loan) => total + loan.amount, 0)) }
}))
function goToSurvey() {
  void router.push({ path: `/pembinaan-gadai/survey/${caseId.value}`, query: route.query })
}

function openHistory(officer: string, date: string, saved = false, inspection = false, savedInspection = false) {
  selectedHistory.value = { officer, date, saved, inspection, savedInspection }
  historyDialogOpen.value = true
}
</script>

<template>
  <SprintModuleShell
    :title="isHistory ? 'Lihat Detail' : 'Detail Pembinaan Gadai'"
    :breadcrumbs="[{ label: 'Beranda', to: withRole('/beranda') }, { label: isHistory ? 'Pembinaan Gadai' : 'Pembinaan Kredit' }, { label: isHistory ? 'Riwayat Pembinaan Gadai' : isApproval ? 'Persetujuan Pembinaan Gadai' : isDelegation ? 'Daftar Delegasi Pembinaan Gadai' : 'Daftar Pembinaan Gadai', to: withRole(listPath) }, isHistory ? 'Lihat Detail' : 'Detail Pembinaan Gadai']"
    :back-to="withRole(listPath)"
    :home-to="withRole('/beranda')"
    :profile-role="profileRole"
    :show-auth-toggle="false"
    entry-navbar
    search-placeholder="Cari (contoh: Pengajuan Mikro)"
  >
    <div class="pg-detail-page">
      <ModuleSectionCard v-model="isStatusOpen" title="Detail Status" class="pg-detail-section">
        <div class="pg-status-grid">
          <div class="pg-detail-pairs">
            <div><strong>Status</strong><span>:</span><CoachingStatus :status="customer.coachingStatus" /></div>
            <div><strong>Jumlah Pembinaan</strong><span>:</span><span>{{ customer.coachingStatus === 'Sudah Dibina' ? '2' : '0' }}</span></div>
          </div>
          <div class="pg-detail-pairs">
            <div><strong>Jenis Kredit</strong><span>:</span><span>{{ creditTypeFor(customer) }}</span></div>
            <div><strong>Tanggal Pembinaan Terakhir</strong><span>:</span><span>{{ customer.lastCoachingDate }}</span></div>
          </div>
        </div>
      </ModuleSectionCard>

      <ModuleSectionCard v-model="isCustomerOpen" title="Data Nasabah" class="pg-detail-section">
        <div class="pg-customer-content">
          <GAlert class="pg-information-banner variant" color="light-blue" variant="info" label="Jika terdapat perubahan data nasabah, silakan lakukan update data pada aplikasi PASSION." />
          <div class="pg-customer-grid">
            <dl v-for="(column, index) in customerColumns" :key="index" class="pg-customer-column">
              <div v-for="[label, value] in column" :key="label">
                <dt>{{ label }}</dt><dd>:</dd><dd>{{ value }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </ModuleSectionCard>

      <ModuleSectionCard v-model="isPortfolioOpen" title="Detail Portofolio Kredit" class="pg-detail-section">
        <div class="pg-portfolio-content">
          <div class="pg-portfolio-cards">
            <div class="pg-credit-summary"><h3>Informasi Kredit Nasabah</h3><div class="pg-credit-summary__items">
            <article v-for="card in portfolioCards" :key="card.title" class="pg-portfolio-summary">
              <strong>{{ card.title }}</strong>
              <div class="pg-portfolio-summary__metrics">
                <div><span>Jumlah Kredit</span><b>{{ card.amount }}</b></div>
                <div><span>Nominal</span><b>{{ card.value }}</b></div>
              </div>
            </article>
            </div></div>
            <article class="pg-potential-card">
              <strong>Potensi Minta Tambah <GTooltip tooltip-text="Total akumulasi potensi penambahan pinjaman yang bisa diajukan dari seluruh nomor kredit." placement="bottom" variant="light" custom-class="pg-portfolio-tooltip" /></strong>
              <b>{{ formatRupiah(potentialFor(customer)) }}</b>
              <div><span>STL per tanggal 10/08/2026<br><strong>Rp1.800.000</strong></span><span>HDLE per tanggal 10/08/2026<br><strong>Rp1.700.000</strong></span></div>
            </article>
          </div>

          <RowsPerPage v-model="rowsPerPage" label="Jumlah kredit per halaman" :options="[10]" class="pg-credit-row-count" />
          <div class="pg-detail-table-scroll pg-horizontal-scroll" role="region" aria-label="Tabel portofolio kredit" tabindex="0">
            <table class="pg-detail-table">
              <colgroup><col style="width:67px"><col style="width:200px"><col style="width:210px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:400px"><col style="width:217px"><col style="width:200px"><col style="width:200px"><col style="width:240px"></colgroup>
              <thead><tr><th>No</th><th>Nomor Kredit</th><th>Rekomendasi Pembinaan</th><th>Tanggal Jatuh Tempo</th><th>Kolektibilitas</th><th>Uang Pinjaman</th><th>Total Taksiran</th><th>Barang Jaminan</th><th>Potensi Minta Tambah</th><th>Tanggal Kredit</th><th>Tanggal Cut Off</th><th>Jenis Kredit</th></tr></thead>
              <tbody><tr v-for="(row, index) in customerLoans" :key="row.number"><td>{{ index + 1 }}</td><td>{{ row.number }}</td><td>{{ row.recommendation }}</td><td>{{ row.dueDate }}</td><td>{{ row.collectibility }}</td><td>{{ formatRupiah(row.amount) }}</td><td>{{ formatRupiah(row.appraisal) }}</td><td>{{ collateralNames[index] }}</td><td>{{ formatRupiah(row.potential) }}</td><td>20 Jan 2026</td><td>20 Sep 2026</td><td>{{ row.creditType }}</td></tr></tbody>
            </table>
          </div>
          <div class="pg-detail-pagination"><span>Menampilkan 1 sampai {{ customerLoans.length }} dari {{ customerLoans.length }} baris</span><GTablePagination v-model="currentPage" :total-rows="customerLoans.length" :per-page="10" /></div>
        </div>
      </ModuleSectionCard>

      <ModuleSectionCard v-model="isHistoryOpen" title="Riwayat Pembinaan" class="pg-detail-section">
        <div class="pg-history-list">
          <article v-if="savedInspection"><span class="pg-history-index">{{ savedSurvey ? 4 : 3 }}</span><div><strong>{{ savedInspection.officer }}</strong><small>{{ new Date(savedInspection.savedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</small></div><GButton label="Lihat Detail" type="tertiary" size="md" @click="openHistory(savedInspection.officer, new Date(savedInspection.savedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), false, true, true)" /></article>
          <article v-if="savedSurvey"><span class="pg-history-index">3</span><div><strong>Thoriq Sadad / P12345</strong><small>Survey tersimpan</small></div><GButton label="Lihat Detail" type="tertiary" size="md" @click="openHistory('Thoriq Sadad / P12345', 'Survey tersimpan', true)" /></article>
          <article><span class="pg-history-index">2</span><div><strong>Aisyah Dhelistya (P12345)</strong><small>12 Juli 2026</small></div><GButton label="Lihat Detail" type="tertiary" size="md" @click="openHistory('Aisyah Dhelistya (P12345)', '12 Juli 2026')" /></article>
          <article><span class="pg-history-index">1</span><div><strong>Nafisah Nur Zakiyah (P93671)</strong><small>12 Maret 2026</small></div><GButton label="Lihat Detail" type="tertiary" size="md" @click="openHistory('Nafisah Nur Zakiyah (P93671)', '12 Maret 2026', false, isHistory && caseId === 'PG-000003')" /></article>
        </div>
      </ModuleSectionCard>
    </div>

    <template v-if="isApproval" #actions>
      <GButton label="Tolak" type="secondary" size="md" :disabled="!canDecide" @click="openApproval('tolak')" />
      <GButton label="Setujui" type="primary" size="md" :disabled="!canDecide" @click="openApproval('setuju')" />
    </template>
    <template v-else-if="!isHistory" #actions><GButton label="Proses Survey" type="primary" size="md" @click="goToSurvey" /></template>
    <ApprovalDecisionDialogs v-if="isApproval" v-model="approvalConfirm" :case-ids="[caseId]" :action="approvalAction" @saved="approvalSaved" @finished="approvalFinished" />
    <HistoryDetailDialog v-model="historyDialogOpen" :officer="selectedHistory.officer" :date="selectedHistory.date" :high-exposure="isHighExposure(customer.totalExposure)" :survey="selectedHistory.saved ? savedSurvey : null" :inspection="selectedHistory.inspection" :collateral="selectedHistory.savedInspection ? savedInspection?.items : customerLoans.map((loan, index) => ({ number: loan.number, name: collateralNames[index] || '-' }))" :inspection-result="selectedHistory.savedInspection ? savedInspection : null" :example-outcome="exampleHistoryNote(customer)" />
  </SprintModuleShell>
</template>

<style scoped lang="scss">
.pg-detail-page { margin:16px 0 32px; overflow:hidden; border-radius:8px; background:var(--g-kit-white, #fff); box-shadow:var(--bb-elevation-1, 0 2px 6px rgba(0,0,0,.14), 0 0 2px rgba(0,0,0,.08)); }
.pg-detail-section { margin:0; padding:16px 24px; border:0; border-radius:0; border-bottom:8px solid var(--g-kit-black-10, #f8f8f8); }
.pg-detail-section:first-child { padding-top:24px; }
.pg-detail-section:last-child { padding-bottom:24px; border-bottom:0; }
.pg-detail-section :deep(.module-section-card__title) { font-size:20px; line-height:30px; }
.pg-status-grid { display:grid; grid-template-columns:1fr 1fr; gap:24px; }
.pg-detail-pairs { display:flex; flex-direction:column; gap:12px; }
.pg-detail-pairs > div { display:grid; grid-template-columns:165px 4px 1fr; gap:4px; align-items:start; color:var(--g-kit-black-80, #252528); font-size:16px; line-height:24px; }
.pg-detail-pairs strong { font-weight:800; }
.pg-customer-content { min-width:0; }
.pg-information-banner { margin-bottom:16px; }
.pg-information-banner :deep(.alert) { margin:0; padding:12px; font-size:12px; line-height:18px; }
.pg-customer-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px 24px; margin:0; }
.pg-customer-column { display:flex; flex-direction:column; gap:12px; margin:0; }
.pg-customer-column > div { display:grid; grid-template-columns:165px 4px minmax(0,1fr); gap:4px; font-size:16px; line-height:24px; }
.pg-customer-grid dt { font-weight:800; }
.pg-customer-grid dd { margin:0; font-weight:600; overflow-wrap:anywhere; }
.pg-portfolio-content { min-width:0; }
.pg-portfolio-cards { display:grid; grid-template-columns:688fr 400fr; gap:16px; margin-bottom:16px; }
.pg-credit-summary { min-height:226px; padding:12px 16px; border-radius:8px; background:rgba(232,241,249,.5); box-shadow:inset 0 0 0 1px #f1f8ec; }
.pg-credit-summary h3 { margin:0 0 24px; font-size:18px; line-height:26px; font-weight:800; }
.pg-credit-summary__items { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:24px; }
.pg-portfolio-summary,.pg-potential-card { display:flex; min-width:0; flex-direction:column; gap:8px; color:var(--g-kit-black-80, #252528); }
.pg-potential-card { min-height:226px; gap:12px; padding:12px 16px; border-radius:8px; }
.pg-portfolio-summary > strong,.pg-potential-card > strong { min-height:40px; font-size:14px; font-weight:800; line-height:20px; }
.pg-portfolio-summary__metrics { display:flex; flex-direction:column; gap:8px; }
.pg-portfolio-summary__metrics > div { display:flex; flex-direction:column; gap:4px; }
.pg-portfolio-summary span { color:var(--g-kit-black-60, #58585b); font-size:12px; line-height:18px; }
.pg-portfolio-summary b { font-size:18px; line-height:26px; font-weight:800; }
.pg-potential-card { background:#f1f8ec; }
.pg-potential-card > strong { min-height:26px; font-size:18px; line-height:26px; }
.pg-potential-card > strong :deep(.tooltip-icon-wrapper img) { width:18px; height:18px; }
:global(.tooltip.pg-portfolio-tooltip) { --bs-tooltip-max-width:360px; }
:global(.tooltip.pg-portfolio-tooltip .tooltip-inner) { width:min(360px, calc(100vw - 32px)); max-width:360px; border:0; box-shadow:0 2px 8px rgba(0,0,0,.15), inset 0 0 0 1px var(--g-kit-black-20, #eeeeef); font-size:14px; line-height:20px; }
.pg-potential-card > b { color:var(--g-kit-lime-50, #00ab4e); font-size:30px; line-height:44px; font-weight:800; }
.pg-potential-card > div { display:flex; justify-content:space-between; gap:8px; margin-top:auto; color:var(--g-kit-black-60, #58585b); font-size:12px; line-height:18px; }
.pg-potential-card > div strong { color:var(--g-kit-black-80, #252528); font-size:18px; line-height:26px; }
.pg-credit-row-count { margin-bottom:16px; }
.pg-detail-table-scroll { overflow:auto; border:1px solid #eeeef0; border-radius:6px; }
.pg-detail-table { width:2534px; table-layout:fixed; border-collapse:collapse; color:var(--g-kit-black-80, #252528); font-size:14px; }
.pg-detail-table th { height:76px; padding:12px 16px; border-right:1px solid var(--g-kit-black-20, #eeeeef); background:var(--g-kit-lime-50, #00ab4e); color:var(--g-kit-white, #fff); font-weight:800; line-height:20px; text-align:left; }
.pg-detail-table td { height:68px; padding:8px 16px; border-right:1px solid var(--g-kit-black-20, #eeeeef); border-bottom:1px solid var(--g-kit-black-20, #eeeeef); font-weight:600; line-height:20px; }
.pg-detail-table tr:nth-child(even) td { background:var(--g-kit-black-10, #f8f8f8); }
.pg-detail-table td:first-child { text-align:center; }
.pg-detail-pagination { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-top:20px; padding-top:12px; color:var(--g-kit-black-60, #58585b); font-size:14px; line-height:20px; }
.pg-detail-pagination :deep(.pagination) { margin:0; }
.pg-history-list { display:flex; flex-direction:column; gap:16px; margin-left:20px; padding-left:44px; border-left:2px solid var(--g-kit-lime-50, #00ab4e); }
.pg-history-list article { position:relative; display:flex; min-height:94px; align-items:center; justify-content:space-between; gap:12px; padding:24px; border-radius:8px; box-shadow:inset 0 0 0 1px var(--g-kit-black-20, #eeeeef); }

.pg-history-index { position:absolute; left:-65px; display:grid; width:40px; height:40px; place-items:center; border-radius:50%; background:#e8f6ed; color:var(--g-kit-lime-50, #00ab4e); font-size:20px; font-weight:800; }
.pg-history-list article div { display:flex; flex-direction:column; color:var(--g-kit-black-80, #252528); font-size:18px; line-height:26px; }
.pg-history-list article strong { font-weight:800; }
.pg-history-list small { color:var(--g-kit-black-60, #58585b); font-size:14px; line-height:20px; }
.pg-history-list :deep(.btn-tertiary) { padding:0; font-size:16px; font-weight:800; }
:deep(.sprint-module-shell__actions-inner .btn) { min-width:209px; }
@media(max-width:900px) {
  .pg-detail-section { padding:18px 12px; }
  .pg-status-grid,.pg-customer-grid { grid-template-columns:1fr; gap:12px; }
  .pg-portfolio-cards { grid-template-columns:1fr; }
}
@media(max-width:767px) {
  .pg-detail-page { margin:0 0 16px; border-radius:0; box-shadow:none; background:var(--g-kit-black-10, #f8f8f8); }
  .pg-detail-section, .pg-detail-section:first-child, .pg-detail-section:last-child { padding:16px; border:0; margin-bottom:8px; }
}
@media(max-width:560px) {
  .pg-detail-pairs > div,.pg-customer-column > div { grid-template-columns:130px 4px minmax(0,1fr); font-size:13px; }
  .pg-credit-summary__items { grid-template-columns:1fr; }
  .pg-detail-pagination { align-items:flex-start; flex-direction:column; }
  :deep(.sprint-module-shell__actions-inner .btn) { min-width:0; width:100%; }
}
</style>
