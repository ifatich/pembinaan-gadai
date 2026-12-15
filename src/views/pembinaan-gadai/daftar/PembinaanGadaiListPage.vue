<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GButton, GDropdown, GInputText, GModalBottomSheet, GTablePagination } from '@/components'
import ApprovalDecisionDialogs from '../persetujuan/ApprovalDecisionDialogs.vue'
import SprintModuleShell from '@/components/shared/admin-layout/SprintModuleShell.vue'
import DelegationDialog from '../delegasi/DelegationDialog.vue'
import RowsPerPage from '../shared/components/RowsPerPage.vue'
import CoachingStatus from '../shared/components/CoachingStatus.vue'
import { creditTypeFor, formatRupiah, pembinaanCases, potentialFor, totalAppraisalFor, type PembinaanCase } from '../shared/data/prototypeData'
import { usePembinaanRole } from '../shared/composables/usePembinaanRole'
import { latestHistoryNote } from '../shared/data/historyNotes'
import { surveySelectionMode } from '../survey/surveySelection'
import { delegationDate, delegationForDisplay, formatDelegationSender } from '../delegasi/delegationStorage'
import { readApprovalDecisions } from '../persetujuan/approvalStorage'
import refreshIcon from '@/assets/figma/pembinaan-gadai-refresh.svg'
import sortIcon from '@/assets/figma/pembinaan-gadai-sort.svg'
import '../shared/styles/table-scroll.css'

const route = useRoute()
const router = useRouter()
const isDelegation = computed(() => route.name === 'delegasi-pembinaan-gadai')
const isHistory = computed(() => route.name === 'riwayat-pembinaan-gadai')
const isApproval = computed(() => route.name === 'persetujuan-pembinaan-gadai')
const pageTitle = computed(() => isHistory.value ? 'Riwayat Pembinaan Gadai' : isApproval.value ? 'Persetujuan Pembinaan Gadai' : isDelegation.value ? 'Daftar Delegasi Pembinaan Gadai' : 'Daftar Pembinaan Gadai')
const approvalDecisions = ref(readApprovalDecisions(localStorage))
const approvalAction = ref<'setuju' | 'tolak'>('setuju')
const approvalConfirm = ref(false)
const approvalNotes = ['Nasabah ingin melakukan perpanjangan gadai', 'Nasabah ingin mengajukan top up', 'Nasabah ingin mengajukan cicilan', 'Nasabah ingin melunasi pinjaman (tebus gadai)', 'Nasabah ingin tebus sebagian', 'Nasabah tidak bisa dihubungi / tidak ada di tempat']
function approvalNote(row: PembinaanCase) {
  try { const survey = JSON.parse(localStorage.getItem(`pembinaan-survey:${row.id}`) || 'null'); return survey?.outcome || approvalNotes[(Number(row.id.slice(-6)) - 1) % approvalNotes.length] } catch { return approvalNotes[(Number(row.id.slice(-6)) - 1) % approvalNotes.length] }
}
function onApprovalSaved() {
  approvalDecisions.value = readApprovalDecisions(localStorage)
  selectedIds.value = []
  activePage.value = 1
}
const { roleLevel, profileRole, userRole, withRole, isPusat, isBranchLeader, canBulk: roleCanBulk, canSendDelegation, canSurveyDelegation } = usePembinaanRole()
const canBulk = computed(() => roleCanBulk.value && (!isDelegation.value || canSurveyDelegation.value))
const showRowActions = computed(() => !isDelegation.value || canSurveyDelegation.value)
const rowsPerPage = ref(10)
const activePage = ref(1)
const cifSearch = ref('')
const wilayah = ref(isPusat.value ? '' : 'jakarta-1')
const area = ref(roleLevel.value >= 1 ? 'senen' : 'all')
const cabang = ref(roleLevel.value >= 2 ? 'pasar-senen' : 'all')
const outletLocked = computed(() => roleLevel.value >= 3 && !isDelegation.value && !(isHistory.value && userRole.value.toLowerCase() === 'penaksir'))
const outlet = ref(outletLocked.value ? 'atrium' : 'all')
const jenisKredit = ref('all')
const rekomendasi = ref('all')
const status = ref('all')
const statusOptions = [{ label: 'Semua', value: 'all' }, { label: 'Sudah Dibina', value: 'Sudah Dibina' }]
const selectedIds = ref<string[]>([])
const showDelegation = ref(false)
const showBulkSurveyConfirmation = ref(false)
const appliedFilters = ref({ cif: '', recommendation: 'all', credit: 'all', status: 'all', outlet: outlet.value })
const sortAscending = ref(true)
const historySortField = ref<'total' | 'coached' | null>(null)
// Data contoh riwayat menganggap seluruh pinjaman pada nasabah yang sudah dibina telah dibina.
const coachedAmount = (row: PembinaanCase) => row.coachingStatus === 'Sudah Dibina' ? row.totalExposure : 0
const historyNote = (row: PembinaanCase) => latestHistoryNote(localStorage, row)
function sortHistory(field: 'total' | 'coached') {
  sortAscending.value = historySortField.value === field ? !sortAscending.value : true
  historySortField.value = field
  activePage.value = 1
}
const lastUpdated = ref('10/08/2026, 10.00 AM')
const delegationFor = (id: string) => delegationForDisplay(localStorage, id)

const allOption = [{ label: 'Semua', value: 'all' }]
const locations = [{ label: 'Jakarta 1', value: 'jakarta-1' }]
const areas = [...allOption, { label: 'Senen', value: 'senen' }]
const branches = [...allOption, { label: 'CP Pasar Senen', value: 'pasar-senen' }]
const outlets = [...allOption, { label: 'UPC Atrium Senen', value: 'atrium' }]
const creditKinds = [
  ...allOption,
  { label: 'Jatuh Tempo dalam 14 Hari', value: 'Jatuh Tempo dalam 14 Hari' },
  { label: 'Sudah Jatuh Tempo dan Belum Cut Off', value: 'Sudah Jatuh Tempo dan Belum Cut Off' },
  { label: 'Sudah Cut Off', value: 'Sudah Cut Off' },
]
const recommendationOptions = [
  ...allOption,
  ...Array.from(new Set(pembinaanCases.map((row) => row.recommendation))).map((label) => ({ label, value: label })),
]

const normalizeCif = (value: string) => value.replace(/\s+/g, '').toLowerCase()
const filteredRows = computed(() => pembinaanCases.filter((row) => {
  const matchesCif = normalizeCif(row.cif).includes(normalizeCif(appliedFilters.value.cif))
  const matchesRecommendation = appliedFilters.value.recommendation === 'all' || row.recommendation === appliedFilters.value.recommendation
  return (!isHistory.value || row.coachingStatus === 'Sudah Dibina') && (!isDelegation.value || delegationFor(row.id) !== null) && (!isApproval.value || !approvalDecisions.value[row.id]) && matchesCif && matchesRecommendation && (appliedFilters.value.status === 'all' || row.coachingStatus === appliedFilters.value.status) && (appliedFilters.value.credit === 'all' || creditTypeFor(row) === appliedFilters.value.credit) && (appliedFilters.value.outlet === 'all' || row.outlet === appliedFilters.value.outlet)
}))
const pageRows = computed(() => {
  const months: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5, Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11 }
  const timestamp = (value: string) => { const [day, month, year] = value.split(' '); return Date.UTC(Number(year), months[month ?? ''] ?? 0, Number(day)) }
  const rows = [...filteredRows.value]
  if (!isHistory.value || historySortField.value) rows.sort((a, b) => (isHistory.value ? (historySortField.value === 'coached' ? coachedAmount(a) - coachedAmount(b) : a.totalExposure - b.totalExposure) : timestamp(a.dueDate) - timestamp(b.dueDate)) * (sortAscending.value ? 1 : -1))
  return rows.slice((activePage.value - 1) * rowsPerPage.value, activePage.value * rowsPerPage.value)
})
const allVisibleSelected = computed(() => pageRows.value.length > 0 && pageRows.value.every((row) => selectedIds.value.includes(row.id)))
const selectedCases = computed(() => pembinaanCases.filter((row) => selectedIds.value.includes(row.id)))
const selectionMode = computed(() => surveySelectionMode(selectedIds.value))

watch(rowsPerPage, () => { activePage.value = 1 })

function applyFilters() {
  appliedFilters.value = { cif: cifSearch.value, recommendation: rekomendasi.value, credit: jenisKredit.value, status: status.value, outlet: outlet.value }
  activePage.value = 1
}

function refreshList() {
  const now = new Date()
  const date = now.toLocaleDateString('en-GB')
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(':', '.')
  lastUpdated.value = `${date}, ${time}`
}

function onVisibleCheckboxChange(event: Event) {
  if (!(event.currentTarget as HTMLInputElement).checked) {
    const visible = new Set(pageRows.value.map((row) => row.id))
    selectedIds.value = selectedIds.value.filter((id) => !visible.has(id))
  } else {
    selectedIds.value = [...new Set([...selectedIds.value, ...pageRows.value.map((row) => row.id)])]
  }
}

function resetFilters() {
  wilayah.value = isPusat.value ? '' : 'jakarta-1'
  area.value = roleLevel.value >= 1 ? 'senen' : 'all'
  cabang.value = roleLevel.value >= 2 ? 'pasar-senen' : 'all'
  outlet.value = outletLocked.value ? 'atrium' : 'all'
  jenisKredit.value = 'all'
  rekomendasi.value = 'all'
  status.value = 'all'
  cifSearch.value = ''
  applyFilters()
}

function openDetail(row: PembinaanCase) {
  void router.push({ path: isHistory.value ? `/riwayat-pembinaan-gadai/detail/${row.id}` : isApproval.value ? `/persetujuan-pembinaan-gadai/detail/${row.id}` : `/pembinaan-gadai/detail/${row.id}`, query: { ...route.query, ...(isDelegation.value ? { source: 'delegasi' } : {}) } })
}

function openSurvey(row: PembinaanCase) {
  if (selectionMode.value === 'bulk') return
  const query = { ...route.query }
  delete query.bulk
  delete query.caseId
  if (isDelegation.value) query.source = 'delegasi'
  void router.push({ path: `/pembinaan-gadai/survey/${row.id}`, query })
}

function startSelectedSurvey() {
  if (selectionMode.value === 'single') {
    const target = selectedCases.value[0]
    if (target) openSurvey(target)
  } else if (selectionMode.value === 'bulk') {
    showBulkSurveyConfirmation.value = true
  }
}

function openBulkSurvey() {
  if (selectionMode.value !== 'bulk') return
  showBulkSurveyConfirmation.value = false
  void router.push({ path: '/pembinaan-gadai/survey', query: { ...route.query, ...(isDelegation.value ? { source: 'delegasi' } : {}), bulk: '1', caseId: selectedIds.value } })
}
</script>

<template>
  <SprintModuleShell
    :title="pageTitle"
    :breadcrumbs="[{ label: 'Beranda', to: withRole('/beranda') }, { label: isHistory ? 'Pembinaan Gadai' : 'Pembinaan Kredit' }, pageTitle]"
    :back-to="withRole('/beranda')"
    :home-to="withRole('/beranda')"
    :profile-role="profileRole"
    :show-auth-toggle="false"
    entry-navbar
    search-placeholder="Cari (contoh: Pengajuan Mikro)"
  >
    <section class="pg-list-card" :aria-label="pageTitle">
      <div class="pg-list-card__updated">
        <span>Last updated on {{ lastUpdated }}</span>
        <button type="button" aria-label="Perbarui daftar" @click="refreshList">
          <img :src="refreshIcon" alt="" aria-hidden="true">
        </button>
      </div>

      <div class="pg-filter-grid">
        <label class="pg-filter-field">
          <span>Wilayah</span>
          <GDropdown v-model="wilayah" :items="locations" item-value="value" item-text="label" :placeholder="isPusat ? 'Pilih wilayah' : undefined" class="pg-kit-dropdown" :class="{ 'pg-filter-field--disabled': !isPusat }" :disabled="!isPusat" />
        </label>
        <label class="pg-filter-field">
          <span>Area</span>
          <GDropdown v-model="area" :items="areas" item-value="value" item-text="label" class="pg-kit-dropdown" :class="{ 'pg-filter-field--disabled': roleLevel >= 1 }" :disabled="roleLevel >= 1" />
        </label>
        <label class="pg-filter-field">
          <span>Cabang</span>
          <GDropdown v-model="cabang" :items="branches" item-value="value" item-text="label" class="pg-kit-dropdown" :class="{ 'pg-filter-field--disabled': roleLevel >= 2 }" :disabled="roleLevel >= 2" />
        </label>
        <label class="pg-filter-field">
          <span>Outlet</span>
          <GDropdown v-model="outlet" :items="outlets" item-value="value" item-text="label" class="pg-kit-dropdown" :class="{ 'pg-filter-field--disabled': outletLocked }" :disabled="outletLocked" />
        </label>
        <label v-if="!isHistory" class="pg-filter-field">
          <span>Jenis Kredit</span>
          <GDropdown v-model="jenisKredit" :items="creditKinds" item-value="value" item-text="label" class="pg-kit-dropdown" />
        </label>
        <label v-if="!isHistory" class="pg-filter-field">
          <span>Rekomendasi Pembinaan</span>
          <GDropdown v-model="rekomendasi" :items="recommendationOptions" item-value="value" item-text="label" class="pg-kit-dropdown" />
        </label>
        <label v-if="isHistory" class="pg-filter-field"><span>Status Pembinaan</span><GDropdown v-model="status" :items="statusOptions" item-value="value" item-text="label" class="pg-kit-dropdown" /></label>
        <label class="pg-filter-field pg-filter-field--cif">
          <span>Cari CIF</span>
          <GInputText v-model="cifSearch" placeholder="Masukkan CIF" />
        </label>
      </div>

      <div class="pg-table-toolbar">
        <RowsPerPage v-model="rowsPerPage" label="Jumlah baris per halaman" />
        <div class="pg-filter-actions">
          <GButton label="Reset Filter" type="neutral" size="md" class="pg-filter-actions__button" @click="resetFilters" />
          <GButton label="Cari" type="secondary" size="md" class="pg-filter-actions__button" @click="applyFilters" />
        </div>
      </div>

      <div class="pg-table-scroll pg-horizontal-scroll" role="region" :aria-label="isHistory ? 'Tabel riwayat pembinaan gadai' : isApproval ? 'Tabel persetujuan pembinaan gadai' : isDelegation ? 'Tabel delegasi pembinaan gadai' : 'Tabel daftar pembinaan gadai'" tabindex="0">
        <table v-if="isApproval" class="pg-table pg-approval-table">
          <colgroup><col style="width:80px"><col style="width:67px"><col style="width:217px"><col style="width:217px"><col style="width:400px"><col style="width:160px"><col style="width:255px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:210px"><col style="width:120px"></colgroup>
          <thead><tr><th class="pg-table__select"><input type="checkbox" :checked="allVisibleSelected" aria-label="Pilih semua baris" @change="onVisibleCheckboxChange"></th><th>No</th><th>Tanggal Pembinaan</th><th>Petugas Pembinaan</th><th>Catatan Pembinaan</th><th>CIF</th><th>Nama Nasabah</th><th>Jumlah Nomor Kredit</th><th>Outlet</th><th>Jumlah Uang Pinjaman</th><th>Jumlah Uang Pinjaman Sudah Dibina</th><th>Tanggal Pembinaan Terakhir</th><th class="pg-table__actions">Aksi</th></tr></thead>
          <tbody><tr v-for="(row,index) in pageRows" :key="row.id"><td class="pg-table__select"><input v-model="selectedIds" type="checkbox" :value="row.id" :aria-label="`Pilih ${row.name}`"></td><td>{{ (activePage - 1) * rowsPerPage + index + 1 }}</td><td>16 Jul 2026</td><td>Thoriq Sadad / P12345</td><td>{{ approvalNote(row) }}</td><td>{{ row.cif }}</td><td>{{ row.name }}</td><td>{{ row.loanCount }}</td><td>{{ row.outlet === 'atrium' ? 'UPC Atrium Senen' : 'CP Pasar Senen' }}</td><td>{{ formatRupiah(row.totalExposure, true) }}</td><td>{{ formatRupiah(row.totalExposure, true) }}</td><td>{{ row.lastCoachingDate }}</td><td class="pg-table__actions"><GButton label="Lihat Detail" type="neutral" size="sm" @click="openDetail(row)" /></td></tr>
          <tr v-if="pageRows.length === 0"><td colspan="13" class="pg-table__empty">Data tidak ditemukan.</td></tr></tbody>
        </table>
        <table v-else-if="isHistory" class="pg-table pg-history-table">
          <colgroup><col style="width:67px"><col style="width:160px"><col style="width:200px"><col style="width:150px"><col style="width:200px"><col style="width:200px"><col style="width:220px"><col style="width:160px"><col style="width:200px"><col style="width:119px"></colgroup>
          <thead><tr><th>No</th><th>CIF</th><th>Nama Nasabah</th><th>Jumlah Nomor Kredit</th><th>Outlet</th><th :aria-sort="historySortField === 'total' ? (sortAscending ? 'ascending' : 'descending') : 'none'"><button class="pg-sort" type="button" @click="sortHistory('total')">Total Uang Pinjaman <img :src="sortIcon" alt="" width="16" height="16"></button></th><th :aria-sort="historySortField === 'coached' ? (sortAscending ? 'ascending' : 'descending') : 'none'"><button class="pg-sort" type="button" @click="sortHistory('coached')">Total Uang Pinjaman Sudah di Bina <img :src="sortIcon" alt="" width="16" height="16"></button></th><th>Status Pembinaan</th><th>Catatan Terakhir</th><th class="pg-table__actions">Aksi</th></tr></thead>
          <tbody><tr v-for="(row, index) in pageRows" :key="row.id"><td>{{ (activePage - 1) * rowsPerPage + index + 1 }}</td><td>{{ row.cif }}</td><td>{{ row.name }}</td><td>{{ row.loanCount }}</td><td>{{ row.outlet === 'atrium' ? 'UPC Atrium Senen' : '12300 - CP Pasar Senen' }}</td><td class="pg-history-amount">{{ formatRupiah(row.totalExposure) }}</td><td class="pg-history-amount">{{ formatRupiah(coachedAmount(row)) }}</td><td><CoachingStatus :status="row.coachingStatus" /></td><td>{{ historyNote(row) }}</td><td class="pg-table__actions"><GButton label="Lihat Detail" type="secondary" size="sm" @click="openDetail(row)" /></td></tr><tr v-if="pageRows.length === 0"><td colspan="10" class="pg-table__empty"><span class="pg-table__empty-message">Tidak ada data yang ditampilkan.</span></td></tr></tbody>
        </table>
        <table v-else class="pg-table pg-list-table" :class="{ 'pg-list-table--delegation': isDelegation, 'pg-list-table--selectable': canBulk, 'pg-list-table--without-actions': !showRowActions }">
          <colgroup>
            <col v-if="canBulk" style="width:80px"><col style="width:67px"><col style="width:160px"><col style="width:200px"><col style="width:217px"><col style="width:255px"><col style="width:216px"><col v-if="!isDelegation" style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:217px"><col v-if="!isDelegation" style="width:240px"><col v-if="isDelegation" style="width:200px"><col :style="{ width: isDelegation ? '180px' : '200px' }"><col :style="{ width: isDelegation ? '180px' : '210px' }"><col v-if="showRowActions" style="width:220px">
          </colgroup>
          <thead>
            <tr>
              <th v-if="canBulk" class="pg-table__select"><input type="checkbox" :checked="allVisibleSelected" aria-label="Pilih semua baris" @change="onVisibleCheckboxChange"></th>
              <th class="pg-table__number">No</th>
              <th class="pg-table__cif">CIF</th>
              <th class="pg-table__due" :aria-sort="sortAscending ? 'ascending' : 'descending'"><button class="pg-sort" type="button" @click="sortAscending = !sortAscending">Tanggal Jatuh Tempo Terdekat <img v-if="isDelegation" :src="sortIcon" alt="" width="16" height="16"><span v-else aria-hidden="true">↕</span></button></th>
              <th class="pg-table__recommendation">Rekomendasi Pembinaan</th>
              <th class="pg-table__name">Nama Nasabah</th>
              <th>No. Handphone</th><th v-if="!isDelegation">Jumlah Nomor Kredit</th><th>Outlet</th><th>Total Uang Pinjaman</th><th>Total Taksiran</th><th>Potensi Minta Tambah</th><th v-if="!isDelegation">Jenis Kredit</th><th v-if="isDelegation">Pemberi Disposisi</th><th>Status Pembinaan</th><th>{{ isDelegation ? 'Tanggal Delegasi Pembinaan' : 'Tanggal Pembinaan Terakhir' }}</th>
              <th v-if="showRowActions" class="pg-table__actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in pageRows" :key="row.id">
              <td v-if="canBulk" class="pg-table__select"><input v-model="selectedIds" type="checkbox" :value="row.id" :aria-label="`Pilih ${row.name}`"></td>
              <td class="pg-table__number">{{ (activePage - 1) * rowsPerPage + index + 1 }}</td>
              <td class="pg-table__cif">{{ row.cif }}</td>
              <td class="pg-table__due">{{ row.dueDate }}</td>
              <td class="pg-table__recommendation">{{ row.recommendation }}</td>
              <td class="pg-table__name">{{ row.name }}</td>
              <td>{{ row.phone }}</td><td v-if="!isDelegation">{{ row.loanCount }}</td><td>{{ row.outlet === 'atrium' ? 'UPC Atrium Senen' : '12300 - CP Pasar Senen' }}</td><td>{{ formatRupiah(row.totalExposure, true) }}</td><td>{{ formatRupiah(totalAppraisalFor(row), true) }}</td><td>{{ formatRupiah(potentialFor(row), true) }}</td><td v-if="!isDelegation">{{ creditTypeFor(row) }}</td><td v-if="isDelegation">{{ formatDelegationSender(delegationFor(row.id)?.sender, row.id) }}</td><td><CoachingStatus :status="row.coachingStatus" /></td><td>{{ isDelegation ? delegationDate(delegationFor(row.id)?.date || '') : row.lastCoachingDate }}</td>
              <td v-if="showRowActions" class="pg-table__actions">
                <div class="pg-table__action-buttons">
                  <GButton label="Lihat Detail" type="neutral" size="sm" @click="openDetail(row)" />
                  <GButton label="Proses Survey" type="secondary" size="sm" :disabled="selectionMode === 'bulk'" @click="openSurvey(row)" />
                </div>
              </td>
            </tr>
            <tr v-if="pageRows.length === 0"><td :colspan="(isDelegation ? 13 : 14) + (canBulk ? 1 : 0) + (showRowActions ? 1 : 0)" class="pg-table__empty"><span class="pg-table__empty-message">{{ isDelegation ? 'Tidak ada data yang ditampilkan.' : 'Data tidak ditemukan.' }}</span></td></tr>
          </tbody>
        </table>
      </div>

      <div class="pg-table-footer">
        <div class="pg-table-footer__summary">
          <strong v-if="!isHistory && (canBulk || isApproval)">{{ selectedIds.length }} Daftar Pembinaan Dipilih</strong>
          <span v-if="!isHistory && !isApproval && selectionMode === 'bulk'">Gunakan tombol Proses Survey di bawah untuk memproses nasabah terpilih bersama.</span>
          <span>Menampilkan {{ filteredRows.length ? (activePage - 1) * rowsPerPage + 1 : 0 }} sampai {{ Math.min(activePage * rowsPerPage, filteredRows.length) }} dari {{ filteredRows.length }} baris</span>
        </div>
        <GTablePagination v-model="activePage" :total-rows="filteredRows.length" :per-page="rowsPerPage" />
      </div>
    </section>

    <template v-if="isApproval" #actions>
      <GButton label="Tolak" type="secondary" size="md" :disabled="selectedIds.length === 0" @click="approvalAction = 'tolak'; approvalConfirm = true" />
      <GButton label="Setujui" type="primary" size="md" :disabled="selectedIds.length === 0" @click="approvalAction = 'setuju'; approvalConfirm = true" />
    </template>
    <template v-else-if="!isHistory && canBulk" #actions>
      <GButton v-if="!isDelegation && canSendDelegation" label="Delegasi" type="neutral" size="md" :disabled="selectedIds.length === 0" @click="showDelegation = true" />
      <GButton label="Proses Survey" type="primary" size="md" :disabled="selectedIds.length === 0" @click="startSelectedSurvey" />
    </template>
    <ApprovalDecisionDialogs v-model="approvalConfirm" :case-ids="selectedIds" :action="approvalAction" :show-bulk-notice="isBranchLeader && selectedIds.length > 1" @saved="onApprovalSaved" />
    <DelegationDialog v-model="showDelegation" :case-ids="selectedIds" @saved="selectedIds = []" />
    <GModalBottomSheet v-model="showBulkSurveyConfirmation" title="Konfirmasi Proses Survey" size="sm" class="pg-bulk-confirmation">
      <template #body>
        <div class="pg-bulk-confirmation__copy">
          <p>Data yang dipilih akan diproses secara bersamaan. Pastikan aktivitas pembinaan, kondisi agunan, dan catatan pembinaan <strong>memiliki kondisi yang sama.</strong></p>
          <p>Apakah Anda yakin ingin melanjutkan?</p>
        </div>
      </template>
      <template #footer>
        <div class="pg-confirm-actions">
          <GButton label="Cek Kembali" type="neutral" size="md" @click="showBulkSurveyConfirmation = false" />
          <GButton label="Ya, Proses Survey" type="primary" size="md" @click="openBulkSurvey" />
        </div>
      </template>
    </GModalBottomSheet>
  </SprintModuleShell>
</template>

<style scoped lang="scss">
.pg-history-table .pg-table__actions :deep(.btn:first-child) { border-color:var(--g-kit-lime-50, #00ab4e); color:var(--g-kit-lime-50, #00ab4e); }
.pg-list-card {
  margin: 16px 0 32px;
  padding: 24px;
  border: 0;
  border-radius: 6px;
  background: var(--g-kit-white, #fff);
  box-shadow: var(--bb-elevation-1, 0 2px 6px rgba(0,0,0,.14), 0 0 2px rgba(0,0,0,.08));
}
.pg-list-card__updated { display:flex; align-items:center; gap:4px; height:40px; margin-bottom:16px; color:var(--g-kit-black-50, #939597); font-size:14px; line-height:20px; }
.pg-list-card__updated button { display:grid; width:16px; height:16px; place-items:center; padding:0; border:0; background:transparent; cursor:pointer; }
.pg-filter-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); column-gap:28px; row-gap:16px; margin-bottom:16px; }
.pg-filter-field { display:flex; min-width:0; flex-direction:column; gap:4px; color:var(--g-kit-black-80, #252528); font-size:14px; font-weight:800; line-height:20px; }
.pg-filter-field :deep(.group-input) { width:100%; margin-bottom:0; }
.pg-filter-field :deep(.form-label) { margin-bottom:0; color:var(--g-kit-black-80, #252528); font-size:14px; font-weight:800; line-height:20px; }
.pg-filter-field :deep(.gkit-dd) { min-height:48px; border-radius:6px; }
.pg-filter-field :deep(.dropdown-placeholder) { font-size:16px; line-height:24px; }
.pg-filter-field--disabled :deep(.gkit-dd) { background:var(--g-kit-black-20, #eeeeef); }
.pg-filter-field--cif { width:100%; }
.pg-filter-field--cif :deep(input) { width:100%; min-width:0; height:48px; padding:0 12px; border:1px solid var(--g-kit-black-20, #eeeeef); border-radius:6px; background:var(--g-kit-white, #fff); box-sizing:border-box; color:var(--g-kit-black-80, #252528); font-family:inherit; font-size:16px; font-weight:600; line-height:24px; }
.pg-filter-field--cif :deep(input::placeholder) { color:var(--g-kit-black-50, #939597); }
.pg-table-toolbar { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:0 0 16px; }
.pg-filter-actions { display:flex; gap:24px; }
.pg-filter-actions__button { width:164px; }
.pg-table-scroll { isolation:isolate; overflow:auto; border:1px solid var(--g-kit-black-20, #eeeeef); border-radius:6px; }
.pg-table { table-layout:fixed; border-collapse:separate; border-spacing:0; color:var(--g-kit-black-80, #252528); font-size:14px; }
/* Fixed table widths equal their colgroup totals, so the browser does not distribute
   extra space into the sticky action column. */
.pg-approval-table { width:2526px; }
.pg-history-table { width:1676px; }
.pg-history-table th { min-width:0; line-height:20px; }
.pg-history-table td.pg-history-amount { text-align:right; }
.pg-history-table .pg-sort { gap:8px; cursor:pointer; }
.pg-history-table .pg-sort img { flex:none; }
.pg-list-table { width:3002px; }
.pg-list-table--delegation { width:2712px; }
.pg-list-table--delegation.pg-list-table--without-actions { width:2492px; }
.pg-list-table--selectable { width:3082px; }
.pg-list-table--delegation.pg-list-table--selectable { width:2792px; }
.pg-table th { min-width:160px; height:76px; padding:12px 16px; border-right:1px solid var(--g-kit-black-20, #eeeeef); border-bottom:1px solid var(--g-kit-black-20, #eeeeef); background:var(--g-kit-lime-50, #00ab4e); color:var(--g-kit-white, #fff); font-size:14px; font-weight:800; line-height:18px; text-align:left; }
.pg-table td { height:68px; padding:8px 16px; border-right:1px solid var(--g-kit-black-20, #eeeeef); border-bottom:1px solid var(--g-kit-black-20, #eeeeef); background:var(--g-kit-white, #fff); font-weight:600; line-height:20px; }
.pg-table tr:nth-child(even) td { background:var(--g-kit-black-10, #f8f8f8); }
.pg-table tr:last-child td { border-bottom:0; }
.pg-table th:last-child,.pg-table td:last-child { border-right:0; }
.pg-table th.pg-table__select,.pg-table td.pg-table__select { min-width:80px; width:80px; text-align:center; }
.pg-table th.pg-table__select,.pg-table td.pg-table__select { position:sticky; left:0; z-index:1; }
.pg-table th.pg-table__select { z-index:2; }
.pg-table__select input { appearance:none; display:inline-grid; width:20px; height:20px; margin:0; place-items:center; vertical-align:middle; border:2px solid var(--g-kit-lime-50, #00ab4e); border-radius:4px; background:transparent; cursor:pointer; }
.pg-list-table--delegation .pg-table__select input { width:24px; height:24px; }
/* Kitvue input states otherwise override the selected table checkbox background. */
.pg-list-table--delegation td.pg-table__select input:checked { background:var(--g-kit-lime-50, #00ab4e); }
.pg-list-table--delegation th { line-height:20px; }
.pg-list-table--delegation .pg-sort { cursor:pointer; }
.pg-list-table--delegation .pg-sort img { flex:none; }
.pg-table__select input:checked { border-color:var(--g-kit-lime-50, #00ab4e); background:var(--g-kit-lime-50, #00ab4e); }
.pg-table__select input:checked::after { width:9px; height:5px; border-left:2px solid white; border-bottom:2px solid white; content:''; transform:translateY(-1px) rotate(-45deg); }
.pg-table__select input:focus-visible { outline:2px solid var(--g-kit-lime-50, #00ab4e); outline-offset:2px; }
.pg-table th.pg-table__select input { border-color:var(--g-kit-white, #fff); }
.pg-table th.pg-list-table--delegation .pg-table__select input { width:24px; height:24px; }
/* Kitvue input states otherwise override the selected table checkbox background. */
.pg-list-table--delegation td.pg-table__select input:checked { background:var(--g-kit-lime-50, #00ab4e); }
.pg-list-table--delegation th { line-height:20px; }
.pg-list-table--delegation .pg-sort { cursor:pointer; }
.pg-list-table--delegation .pg-sort img { flex:none; }
.pg-table th.pg-table__select input:checked { background:var(--g-kit-white, #fff); }
.pg-table th.pg-table__select input:checked::after { border-color:var(--g-kit-lime-50, #00ab4e); }
.pg-table__number { min-width:67px !important; width:67px; text-align:center !important; }
.pg-table__cif { width:160px; }
.pg-table__due { width:200px; }
.pg-sort { display:flex; align-items:center; justify-content:space-between; gap:16px; width:100%; padding:0; border:0; background:transparent; color:inherit; font:inherit; text-align:left; }
.pg-sort span { flex:none; }
.pg-table__recommendation { width:220px; }
.pg-table__name { min-width:155px; }
.pg-table th.pg-table__actions,.pg-table td.pg-table__actions { position:sticky; right:0; z-index:2; width:220px; min-width:0; white-space:nowrap; }
.pg-table th.pg-table__actions { z-index:3; box-shadow:inset 1px 0 0 rgba(255,255,255,.7); }
.pg-table td.pg-table__actions { background:#fff; box-shadow:inset 1px 0 0 var(--g-kit-black-20, #eeeeef); }
.pg-table tr:nth-child(even) td.pg-table__actions { background:#f8f8f8; }
.pg-table__action-buttons { display:flex; align-items:center; gap:8px; }
.pg-table__actions :deep(.btn) { width:fit-content; min-height:26px; padding:2px 8px; border-radius:4px; font-size:12px; line-height:18px; }
.pg-table__actions :deep(.btn:first-child) { border-color:#ced0d2; color:var(--g-kit-black-60, #58585b); }
.pg-table__action-buttons :deep(.btn-secondary:last-child) { border-color:var(--g-kit-lime-50, #00ab4e); color:var(--g-kit-lime-50, #00ab4e); }
.pg-approval-table th.pg-table__actions,.pg-approval-table td.pg-table__actions { min-width:120px; width:120px; }
.pg-history-table th.pg-table__actions,.pg-history-table td.pg-table__actions { min-width:119px; width:119px; }
.pg-table__empty { height:100px !important; text-align:center; }
.pg-table__empty-message { position:sticky; left:0; display:block; width:min(100%, 1104px, calc(100vw - 48px)); text-align:center; }
.pg-table-footer { display:flex; align-items:center; justify-content:space-between; gap:20px; min-height:62px; padding-top:12px; border-top:2px solid #eeeef0; }
.pg-table-footer__summary { display:flex; flex-direction:column; gap:2px; color:var(--g-kit-black-60, #58585b); font-size:14px; line-height:20px; }
.pg-table-footer__summary strong { color:var(--g-kit-black-80, #252528); font-size:14px; font-weight:800; }
.pg-table-footer :deep(.pagination) { margin:0; }
:deep(.sprint-module-shell__actions-inner .btn) { min-width:200px; }
:deep(.sprint-module-shell__actions-inner .btn:disabled) { border-color:var(--g-kit-black-50, #939597); background:var(--g-kit-black-50, #939597); color:var(--g-kit-white, #fff); opacity:1; }
:deep(.sprint-module-shell__actions-inner .btn-neutral:disabled) { border-color:var(--g-kit-black-40, #bbbdc0); background:var(--g-kit-black-10, #f8f8f8); color:var(--g-kit-black-50, #939597); }
.pg-confirm-actions { display:flex; flex-direction:column; gap:8px; }
.pg-confirm-actions :deep(.btn) { width:100%; }
.pg-bulk-confirmation__copy { color:var(--g-kit-black-60, #58585b); font-size:14px; font-weight:600; line-height:20px; }
.pg-bulk-confirmation__copy p { margin:0; font-size:inherit; line-height:inherit; }
.pg-bulk-confirmation__copy p + p { margin-top:24px; }
:global(.modal.custom-modal.pg-bulk-confirmation .custom-modal-footer) { padding-top:0; border-top:0; }

@media(max-width:900px) {
  .pg-list-card { padding:16px; }
  .pg-filter-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .pg-filter-field--cif { width:auto; }
  .pg-filter-actions { gap:8px; }
  .pg-filter-actions__button { width:auto; }
  .pg-table-footer { align-items:flex-start; flex-direction:column; }
}
@media(max-width:560px) {
  .pg-list-card { margin-top:0; padding:12px; }
  .pg-filter-grid { grid-template-columns:minmax(0,1fr); }
  .pg-table-toolbar { align-items:flex-start; flex-direction:column; }
  .pg-filter-actions { width:100%; }
  .pg-filter-actions__button { flex:1; }
  .pg-table-footer :deep(.pagination) { max-width:100%; overflow:auto; }
  :deep(.sprint-module-shell__actions-inner .btn) { min-width:0; flex:1; }
}
@media(max-width:767px) {
  .pg-list-card { margin:0 0 16px; border:0; border-radius:0; box-shadow:none; }
}
</style>
